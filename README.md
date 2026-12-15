# EdCo website — phase 1

A new corporate site for The Education Company, built to the *EdCo Website — Master Brief*
(Sept 2026). Static and fast, with content managed in **Prismic**.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # builds into .vercel/output/, then the search index
npm run preview  # serve the built static output
npm run check    # type-check
```

Every page is prerendered to HTML from published Prismic content. The only
routes that run on request are Prismic's draft previews and the slice
simulator's render route (see *Prismic* below).

Node 22 (pinned via Volta in `package.json`).

## Why this stack

- **Astro 5:** static output, with little JS shipped: the nav toggle, the
  listings' filters and the forms. Server code runs only for Prismic previews and
  form submissions.
- **Tailwind 4:** design tokens live in `src/styles/global.css` under `@theme`.
- **Pagefind:** search index built from the output at build time. No search service,
  no API key, works on any static host.
- **Prismic:** hosted headless CMS. Editors get their own logins, a media library,
  previews and scheduling. Content models are kept in code (below).

## Where the content lives

| Content | In Prismic as | Read by |
| --- | --- | --- |
| Every page built from components: the homepage, the top-level page of each section and the pages below it, insights, opinion, provision blueprints, Contact, For Educators | One page type each (see below) | [pages.ts](src/lib/pages.ts), [PageView.astro](src/components/PageView.astro) |
| Case studies hub, Search, 404 | One single-instance type each, with fixed fields | [pageCopy.ts](src/data/pageCopy.ts) |
| The Listen → Grow model, proof figures, client logos, themes | `site_settings` | [pageCopy.ts](src/data/pageCopy.ts), then `model.ts`, `proof.ts` |
| Case studies | `case_study` | content collection `caseStudies` |
| Main menu, and the footer's section lists | Each section page's "Show in main menu" and "Menu order" (Preview tab) | [menu.ts](src/lib/menu.ts) |
| The menu's top level, the footer's extra links, contact details | Code: [site.ts](src/data/site.ts), [pageTypes.ts](prismic/pageTypes.ts) | |
| Mock testimonials and quotes | Code: [mock.ts](src/data/mock.ts) | |

## Prismic

Repository `66bbee42` (“EdCo Website”), https://66bbee42.prismic.io. Pages are
built from **published** content, so a change appears after the next build,
which publishing triggers automatically. The editor guide for EdCo is at
https://claude.ai/artifact/CQ92WZ2jERv9PMoxJUya5Y.

- **Content models are code**, typed against `@prismicio/client`:
  - [prismic/pageTypes.ts](prismic/pageTypes.ts): the page types, each with its
    address and the section it sits in.
  - [prismic/models.ts](prismic/models.ts): their fields and the components.
  - [prismic/specs.ts](prismic/specs.ts): fields for the pages still built
    from fixed fields, and the settings. The same spec turns their content
    back into the shape the templates read ([prismic/shape.ts](prismic/shape.ts)).

  Change any of them, then push with `node --env-file=.env scripts/prismic.ts push`
  (`status` shows what would change). This uses Prismic's Types API directly,
  because the Prismic CLI only works in Next.js, Nuxt and SvelteKit projects.
  Don't edit types in Prismic's own Types screens: a push overwrites them.
- **Page types** follow EdCo's component deck (“EdCo Website Components”, Oct 2026).
  Each section has its own types, even where they're identical for now, so each
  can grow its own fields later:

  | Section | Top-level page | Pages below it |
  | --- | --- | --- |
  | Home | `home_page` | |
  | What are you trying to achieve | `outcomes_hub` | `outcome` (`/<name>/`) |
  | Products | `products_hub` | `product` |
  | Insights & Opinion | `what_we_think_page` (`/insights/`) | `insights_section`, and the articles `insight` and `opinion`, all at `/insights/<name>/` |
  | Capabilities | `capabilities_hub` | `capability` |
  | About | `about_page` | `about_subpage` |
  | Agencies & Partners | `agencies_page` | `agencies_subpage` |
  | Not in the menu | | `provision_blueprint` (`/provision-blueprints/<name>/`) |
  | One page each, not in the menu | `contact_page`, `for_educators_page` | `free_analysis_page` and `customer_page` were archived on 3 November 2026 and their pages removed from `src/pages`; restore a page file there to bring one back. |

  The last four have no site-wide call to action at the foot (`closingCta:
  false` in pageTypes.ts); a page can still add a Call to action component.

  Every one has the same anatomy: a **Page** tab holding only its components, a
  **Preview** tab and an **SEO** tab. The **Preview** tab (title, positioning
  statement, introduction text, interest tags, icon, preview image, link label;
  plus date, author and status on articles) is how the page appears wherever
  another page links to it: How we do it, Outcomes we can help with, Content
  listings, related links and the breadcrumb. One place to edit it.
  On an article, the interest tags show under the byline as "Topics" (labels,
  not links). In How we do it, every panel has its logo or icon above the title.
  A Prismic page that still has its pre-component fields stops the build
  (`assertComponents` in [pages.ts](src/lib/pages.ts)) rather than publish it broken.
- **Components** (Prismic calls them slices), in the deck's order:
  - **Banner** (variations Page and Homepage): title, positioning statement,
    introduction text, banner image. On a page below a section it shows the
    breadcrumb; on an insight or opinion it becomes the article header.
  - **Explainer text** (Layout: Standard, Heading beside text or Wide; Text
    size: Large or Standard; both ignored in an article's body; in an article,
    back-to-back Explainer texts, tables and white Features listings (or other plain components) join into one reading column, with
    a heading's gap between them rather than two sections' padding), **Quote** (variations One column and Two column, both
    with an optional logo of the speaker's organisation, the latter with optional client logos: the ones added to it, or every client logo in Site settings if none are, like a Logo wall), **Outcomes we can help with**,
    **Content listing** (variations Chosen, Latest and Links), **How we do it**,
    **Screenshots** (with an optional bold closing line, and a button that can
    link out to another site in a new tab; Columns 2, 3 or 4; Border and rounded corners shown or hidden; each image shows whole, at its own shape), **Features listing** (Layout: Standard, or Heading beside
    list), **Figures** (a heading and text over
    a row of figures; its own figures, or Site settings' proof figures if it
    has none; each figure's label can link to a page, e.g. "Navigate" to Bespoke
    technology; kept from before the deck at EdCo's request).

  Their renderers are in [src/components/slices/](src/components/slices/);
  [Slices.astro](src/components/Slices.astro) dispatches them. Explainer
  text, Features listing and Screenshots go through the block shapes in
  [blocks.ts](src/data/blocks.ts) ([src/lib/slices.ts](src/lib/slices.ts)),
  and runs of them share a background.
- **Text and image** ([TextImage.astro](src/components/slices/TextImage.astro)):
  text beside a picture, the picture left or right, half and half or 75/25
  either way, with a background option.
- **Table** ([Table.astro](src/components/slices/Table.astro)): Prismic's own
  Table field, so editors add rows and columns in a grid, with an optional
  header row, plus a heading and text above and a note below. In an article it
  sits in the reading column; elsewhere it takes a Background. Wide tables
  scroll sideways inside their box, with edge shadows while there's more.
- **Line breaks:** a new line typed in a plain-text field (a summary, an
  intro, a card's text) shows on the page: the slice zone has `white-space:
  pre-line` ([Slices.astro](src/components/Slices.astro)). Template text in
  components should sit on one line inside its tag, or the break shows too
  (Placeholder opts out).
- **Backgrounds:** every component except Banner, Screenshots, Contact form and
  Customer logins has a Background (white, grey, navy). Plain content
  components given grey or navy stand alone instead of sharing the run's
  background (Slices.astro). Two navy or two grey sections in a row get a
  hairline between them (global.css).
- **Type scale:** one size per job, listed in [global.css](src/styles/global.css):
  hero and display for page headings and the three "big moment" components
  (Statement, one-column Quote, Call to action), title for every other section
  heading, subtitle for card and item titles, lead for the banner, intro for
  text under a section heading. Use these rather than one-off sizes.
- **Banner image colour:** Brand tint (the default) runs the photo through the
  brand duotone; Natural leaves it as taken, keeping the fade that protects the
  text. Natural is on Research and The Curriculum Network as a trial (29 October 2026).
- **Content listing (Latest):** "How many" is a maximum, never empty slots.
  "Show every article" lists them all with a Show more button (How many per
  step, 9 by default); "Filter buttons" adds All / Insights / Opinion / Case
  studies for the types present. The filter goes in the address (#opinion).
  A Latest listing with no articles isn't rendered.
- **Content listing (Chosen):** two or four picked pages go two to a row as
  bigger cards with a photo across the top: the page's Preview image, or else
  its banner photo (Insights & opinion, 14 December 2026).
- **Testimonials** ([Testimonials.astro](src/components/slices/Testimonials.astro)):
  each testimonial is its own Prismic entry (type `testimonial`: text, name, job
  title, company, categories), written once and reused. Categories are entries
  too (`testimonial_category`: name, order), so EdCo can add one without a
  developer. Neither is a page; [testimonials.ts](src/lib/testimonials.ts) reads
  them. The component has two variations. *Chosen* shows the ones picked: one
  is large and centred, more are cards. *All* shows every one, or one
  category, newest first, 12 at a time, with a filter button for each category
  in use (two or more) and the filter in the address (#publishers). The site
  adds the quote marks. With none to show, the component isn't rendered. The
  Quote component is separate: its words are typed on the page itself.
- **Filters and Show more** for Content listing and Testimonials share
  [listing.ts](src/scripts/listing.ts).
- **Screenshots enlarge:** a real screenshot (Screenshots, and the ones in
  expandable cards) opens full size in a modal when clicked. The large copy
  only downloads when it's opened.
- **Banners on phones:** below 768px the photo is left out (and not downloaded)
  and the banner shows a navy-to-blue gradient instead. No orange in it, so the
  copy keeps its contrast.
- **Earlier components:** Statement, Comparison, How EdCo works (its own stages, or Site settings' model if it
  has none), Page cards,
  Link words, Logo wall, People (the client-facing team: photo, name, role,
  optional line and LinkedIn; initials until there’s a photo; 2–6 per row, or automatic), Latest articles, Link cards, Cards, Steps (with
  optional text, a button and a background), Options, Routes and Call to
  action. They predate the deck; EdCo asked to keep them all as ordinary
  components ([src/components/sections/](src/components/sections/)).
- **Page components**, offered only on their own page (`pageComponents` in
  models.ts): **Contact form** (the enquiry form and its side panel; the
  wording is editable, including a Privacy note under the form that replaces
  the placeholder; the fields and the outcome tick boxes are code) and
  **Customer logins**, unused while the Customer login page is archived (the customer area's heading, logins, support and
  account manager boxes).
- **Placeholders:** text in square brackets, like `[VERIFIED METRIC: 28 years]`,
  or a card titled `[CURRENT EVENT]`, renders as a placeholder chip
  ([src/lib/placeholders.ts](src/lib/placeholders.ts)).
- **Reading content:** [src/lib/prismic.ts](src/lib/prismic.ts) has the client,
  links, images and rich text. Links to this site’s own addresses are made
  relative, so they work on preview builds too.
- **Images** are served from Prismic's image CDN at the sizes the page asks for.
- **Icons** typed into Prismic are checked against the installed sets
  ([src/lib/icons.ts](src/lib/icons.ts)). An unknown name is dropped with a build
  warning rather than failing the build.
- **Previews** work for every page type. Prismic's Preview button goes to
  `/api/preview`, which stores the preview session in Prismic's cookie and
  redirects to `/preview/<published address>`. That route sets
  `Astro.locals.prismicPreview` and renders the same template the published page
  uses: `PageView` for every page built from components (found by its address),
  `CaseStudyView` for case studies, and the page files for the rest.

  Pages and components read content through [src/lib/pages.ts](src/lib/pages.ts)
  (`pages`) and [src/lib/content.ts](src/lib/content.ts) (`siteCopy`, `siteSettings`). These return published content in the static
  build, and content at the preview's ref while previewing, fetched once per
  request. The layout adds `noindex`, Prismic's toolbar (which reloads on save)
  and an "Exit preview" bar. Site settings open on the homepage. The preview
  URLs registered in Prismic are the live site and `localhost:4321`.
- **Live previews in the Page Builder** use the slice simulator at
  `/slice-simulator/`. Prismic sends the sections being edited to that page in
  the browser. It posts them to `/slice-simulator/render`, which renders them
  with the site's own components, and swaps the HTML in. The render route only
  answers that page's own requests ([src/lib/http.ts](src/lib/http.ts)). The
  simulator only accepts messages from `*.prismic.io`.
- **Publishing** fires a Prismic webhook to a Vercel deploy hook, which rebuilds
  `main`. The hook URL is stored only in Prismic.
- **The main menu** is built at each build ([src/lib/menu.ts](src/lib/menu.ts)).
  The top level is one link per section's top-level page, in the order of
  `prismic/pageTypes.ts`, labelled with its Preview title. Under each go the
  section's pages with **Show in main menu** ticked, by **Menu order** (lower
  first, blank last, then oldest first). Outcomes, products, capabilities and
  Insights & Opinion sections start ticked; About and Agencies & Partners
  pages start unticked (`inMenu` in pageTypes.ts). The footer repeats the
  outcomes, products and capabilities lists, plus any page ticked **Show in
  footer even when not in the main menu**. The same order is used wherever
  the site lists those pages.
- **Checking content before it's published:** `PRISMIC_REF` (and
  `PRISMIC_ACCESS_TOKEN`, for a release) build from that ref instead of the
  published content. Local use only.
- **Old addresses:** What We Think became Insights & Opinion on 27 October 2026;
  `/what-we-think/…` redirects ([src/pages/what-we-think/](src/pages/what-we-think/)).
- **History.** The content was restructured into components on 27 October 2026
  by [prismic/restructure.ts](prismic/restructure.ts). It was imported on 26 October 2026 from the JSON and
  Markdown files that used to hold it. Those files, the import scripts, the
  Google Sheet copy deck and the `/admin` publish console it fed are in git
  history before commit "Retire the copy deck and /admin".

## Forms

The contact form and the footer's subscribe form post to
[src/pages/api/form.ts](src/pages/api/form.ts). The contact form is emailed to
EdCo through SendGrid's SMTP relay, with Reply-To set to the visitor. A sign-up
goes straight into EdCo's Dotdigital list ([src/lib/dotdigital.ts](src/lib/dotdigital.ts)):
first name to FIRSTNAME, last name to LASTNAME, with a consent record of the
wording shown under the form (`subscribeConsent` in src/data/site.ts), the
time, page, IP address and browser. EdCo send their own welcome email from
Dotdigital. If Dotdigital isn't set up or refuses a sign-up, it's emailed to
`SUBSCRIBE_TO` instead, marked to add by hand.
[src/scripts/forms.ts](src/scripts/forms.ts) sends them without leaving the page
and shows the thank-you message (the contact form's is editable in Prismic). A
hidden field and a minimum fill-in time turn away most automated spam.

The settings are Vercel environment variables (Settings → Environment
Variables, Production), never committed:

| Variable | Value |
| --- | --- |
| `SMTP_HOST` | `smtp.sendgrid.net` |
| `SMTP_PORT` | `587` (optional; the default) |
| `SMTP_USER` | `apikey` (literally; that is SendGrid's username) |
| `SMTP_PASS` | The SendGrid API key. Mark it **Sensitive**. |
| `FORM_TO` | Who receives submissions; several addresses separated by commas. |
| `SUBSCRIBE_TO` | Optional: who receives the footer's newsletter sign-ups, if not `FORM_TO`. Same format. |
| `FORM_FROM` | The sender, e.g. `EdCo website <website@educationcompany.co.uk>`. Must be a sender or domain verified in SendGrid. |
| `DOTDIGITAL_API_USER` | The Dotdigital API user's email (`apiuser-…@apiconnector.com`; Settings → Access → API users). |
| `DOTDIGITAL_API_PASSWORD` | That API user's password. Mark it **Sensitive**. |
| `DOTDIGITAL_LIST_ID` | The list sign-ups join: `108862874` (the number at the end of the list's address in Dotdigital). |
| `DOTDIGITAL_REGION` | Optional: `r1` (the default), `r2` or `r3`, as at the start of EdCo's Dotdigital address. |

Until the SMTP ones are set, the contact form (and a sign-up Dotdigital can't take) says it couldn't send and give the phone
number. Redeploy after changing them. Failures show in the Vercel function logs,
prefixed `[form]`.

## Site search

[src/pages/search.astro](src/pages/search.astro), using Pagefind (built at the
end of `npm run build`).

- **Only page content is indexed:** `<main>` carries `data-pagefind-body`
  ([Layout.astro](src/layouts/Layout.astro)), so the header, menu, footer and
  breadcrumbs stay out of results. Prototype, preview, search and 404 pages
  leave it off and aren't searchable.
- **Results** are titled with the page's name (Preview title), and filtered
  by **Type** (Products & networks, Capabilities, Insights & opinion, What
  you're trying to achieve, About EdCo; `searchTypeOf` in
  [PageView.astro](src/components/PageView.astro)).
- **Suggested searches** under the empty box come from Prismic (Search →
  Suggested searches), with six defaults until some are set.
- **The interface is our own**, over Pagefind's search API, not its
  ready-made UI. That UI combines filters with AND, so choosing two types
  found nothing. Here the type chips combine with OR, and each shows its
  count for the search (types with none are hidden). Results come 10 at a
  time with Load more, and each whole card is a link. The search and types
  go in the address (`?q=…&type=…`), so results can be shared. If you add a
  Type in `searchTypeOf`, add it to the list at the top of search.astro too.

The Insights & opinion archive (a Content listing with *Show every article*
on) has its own search box over the cards, and pinned articles (Preview tab →
*Pin to the top of article listings*) come first in every article listing.

## Grids

A Grid ([Grid.astro](src/components/Grid.astro)) never shows empty cells: it
uses a column count that divides the items evenly where one does (four steps
four across, ten in two columns), and otherwise widens the last item to finish
the row.

## Hidden pages

- **Case studies** (`/case-studies/`) is hidden until there are case studies:
  the page file is `src/pages/case-studies/_index.astro` (the underscore keeps
  Astro from building it). Rename it to `index.astro` to bring it back. Its
  Prismic copy can stay unpublished; the build carries on without it.

## Search engines

The site is kept out of search until launch: `robots.txt` (`src/pages/robots.txt.ts`)
turns every crawler away and every page carries `<meta name="robots" content="noindex, nofollow">`.
Both follow one switch, `indexable` in `src/data/site.ts`. Set it to `true` on launch day.

## Analytics

The old site's tracking is carried over unchanged, so EdCo's reports carry on: their Google tag
`AW-992802190` (Google Ads, and their GA4 property `G-6JDGTEGX7Y`, which is linked to the tag in
Google's settings) and LinkedIn's Insight tag. The IDs are in `analytics` in `src/data/site.ts`;
the tag is `src/components/Analytics.astro`.

- **Live address only.** The tags load only when the page is served from the `site` address in
  `astro.config.mjs`, so they start by themselves when the domain moves over. Kairos, vercel.app
  and Prismic previews send nothing.
- **Testing elsewhere:** add `?analytics=test` to any address. Google's tag loads, flagged as
  debug traffic, for the rest of that tab (GA4 → Admin → DebugView). `?analytics=off` stops it.
  Activate GA4's Developer traffic filter so test visits stay out of the reports.
- **Form events:** a sent contact form sends `generate_lead` and the Google Ads conversion the old
  form sent (`AW-992802190/1Dh0CJuW7YAYEI7rs9kD`); a newsletter sign-up sends `sign_up`. Both carry
  `form_name`. Mark them as key events in GA4.
- **No cookie banner yet**, as on the old site. Google's consent defaults would go in
  `Analytics.astro`, before the config.

## Accessibility

Audited against WCAG 2.2 AA on 5 November 2026 (axe-core on every page, plus keyboard,
menu, form and reflow checks). Things to keep when changing the code:

- **Focus ring:** navy on light backgrounds, orange inside anything marked `text-ondark`
  (`src/styles/global.css`). Orange alone is too faint on white.
- **Form fields** use `border-field` on white and `border-field-ondark` on navy, which pass 3:1.
  Don't go back to `border-line` for anything a visitor types into.
- **Headings:** never output an empty one, and cards in a listing with no heading of its own
  use `level={2}` (Card and PreviewCard) so no level is skipped.
- **Menus:** Escape closes a header dropdown or the phone menu (`Header.astro`).
- **Still open:** the orange-to-pink gradient on small text and behind white button text
  fails contrast on light backgrounds; waiting on a design decision.

## Mock proof

**Off since 11 November 2026** (`MOCK_PROOF = false`), at EdCo's request: a
Quote with blank text now shows a visible placeholder until someone writes it.

While it was on, empty shout-out bands and every testimonial
showed **invented** quotes from [src/data/mock.ts](src/data/mock.ts), so the design
could be judged in full. The names, roles and organisations are deliberately fake
("Alex Example, Head of Example Partnerships, Sample Learning Ltd"). The mocks
aren't in Prismic, they're kept out of site search, and real copy replaces
them where it exists. **Before launch, set `MOCK_PROOF` to `false`:** every mock
then shows as a visible placeholder again. Running
`grep -rl data-mock .vercel/output/static` lists the pages still showing them.

## Logos

- **Client logos** are in Site settings (Proof tab): a name, a full-colour logo
  and a "permission confirmed" tick for each. The wall shows them on white tiles
  whatever the section's tone, since most brands don't allow recolouring. A note
  under the wall stays until every client is ticked (brief §76). With no logos
  at all, it falls back to the mock wall while `MOCK_PROOF` is on.
- **A Logo wall can have its own logos** (its Logos list), shown in place of
  Site settings' list and without the note. It sets 3, 4 or 5 across to suit
  the number, and fills any gaps in the last row with empty tiles.
- **Quote logos:** both Quote layouts take a logo of the speaker's
  organisation, full colour, on a small white panel when the background is navy.
- **Product logos** are on each product's Preview tab: one for light and one
  for dark backgrounds. [Logo.astro](src/components/Logo.astro) picks the one
  for the background: the banner, product cards, How we do it panels, and Link
  cards that link to the product. A product with only a dark logo shows it on a
  navy panel on light backgrounds.
- SVGs are served straight from Prismic's CDN: its image service would turn
  them into bitmaps. Upload with a file type, or Prismic stores the file as a
  document that image fields reject.
- **EdCo's reversed logo** is an SVG ([public/brand/edco-logo-reversed.svg](public/brand/edco-logo-reversed.svg)),
  used by the footer and the dark header. The positive one is still a bitmap.

## Snapshots

`/v1/` (16 September 2026) and `/v2/` (26 October 2026, before the move to Prismic)
are frozen copies of the whole site, so old and new can be compared side by side. It's
plain HTML in `public/v1/` with its own copies of the CSS and images. Nothing links
to it, it's `noindex`, and it's left out of the sitemap and site search. Prismic
doesn't touch it, and it never changes. Each page has a bar at the top that
links to the same page on the live site, and `/v1/pages/` lists every page.

To take another one, build first and then give the snapshot a new name:

```bash
npm run build && node scripts/snapshot.mjs v2
```

URLs on Vercel are case-sensitive, so the address is `/v1/`, not `/V1/`.

## Placeholders

Brief §77 requires live copy to be visually distinct from content still being sourced.
Every placeholder renders through one component:

```bash
grep -rn "<Placeholder" src/          # every outstanding content item
# unconfirmed figures: in Prismic, Site settings > Proof > Figures, "Verified" unticked
```

They render as dashed orange chips. Removing the styling in `src/components/Placeholder.astro`
hides them all at once — but the point is that anything still bracketed at launch is a
visible bug, not a quiet one.

**No client facts, metrics or testimonials have been invented anywhere in this build.**

## Design system

Derived from the 2024 logo and the *Do schools still need suppliers?* deck, not from a
written brand guideline. Anything marked `PROVISIONAL` needs EdCo sign-off.

- Navy `#0F1421` is the anchor. Dark sections carry the proposition; light sections carry
  editorial. That alternation is how the brand deck works, and it stops a long page reading
  as a generic dark SaaS template.
- The orange `#F7901F` → pink `#E8437F` gradient is the accent. It appears as the ribbon
  device, the rule under section heads, gradient text on standfirsts, and the single
  primary button per view. It is not a background.
- The looping ribbon (`src/assets/brand/ribbon-*.png`) is the signature graphic. Full
  strength beside copy on desktop, a 20% wash behind copy on mobile.
- Type is **Poppins** (display) and **Inter** (body), both provisional stand-ins loaded
  from Google Fonts. Swap for EdCo's licensed face and self-host.

### Icons

`astro-icon`, inlined as an SVG sprite at build — each unique glyph's path data
appears once no matter how often it's used, and **no JavaScript ships**. Icons
take `currentColor`, so they pick up the theme and the gradient for free.

```astro
<Icon name="fa6-solid:magnifying-glass" />   <!-- npm: @iconify-json/fa6-solid -->
<Icon name="my-glyph" />                     <!-- a file in src/icons/ -->
```

Font Awesome **Pro** is deliberately not a build dependency: the licence token
would have to live in Vercel's environment forever. Export any Pro glyph to
`src/icons/` instead and commit the SVG — same licence, hermetic build.

Two treatments, and only two:

**The icon always sits above the heading**, never on the line with it — on the
line it competes with whatever else is there.

- **In a grid** — the bare glyph in the accent colour. Used on the Listen→Grow
  model.
- **In a panel** — the glyph in a gradient disc. Used on the outcome, product
  and capability cards, where it replaces the numeral (a card carries one
  marker, not two, and those sets are options rather than sequences).

Because an icon is a name, changing one is a text instruction rather than an
asset request. Browse at icones.js.org.

### Banner photography

`BannerImage` treats hero photography in CSS, so nothing needs opening in an
image editor and nothing has to be aligned by hand.

| Prop | Effect |
| --- | --- |
| `treatment="fade"` | The photo dissolves into the section ground on its left edge. Works with any crop. |
| `treatment="shape"` | Clipped into a curve echoing the ribbon, in `objectBoundingBox` units so it scales. |
| `duotone` | Brand gradient blended through via `mix-blend-mode: luminosity` — pulls any stock shot onto the palette. |
| `focus` | Which part of the photo survives the crop. |

Images live in `src/assets/banners/` and are named in `src/data/banners.ts`, so
the copy JSON refers to one by key. **Every image must be registered there** —
an unknown key throws at build rather than rendering an empty hero, which is a
mistake that is otherwise silent.

Every hero uses `fade` with `duotone`. The ribbon remains as the fallback when a
page has no photography, and as the decorative wave on the homepage, but it is
no longer the hero device.

An editor never handles a file: they describe the shot, it gets sourced and
named in a line of JSON.

### Shape says whether a thing is clickable

The one rule to hold on to. It came out of review — pills were being used for
process steps that went nowhere, so people tried to click them.

| | Panel | Grid |
| --- | --- | --- |
| Means | this goes somewhere | this is just information |
| Form | own border, radius, gap between siblings | flush cells, shared hairlines, one outer radius |
| Hover | lifts, gradient rule wipes across the top | none |
| Built by | `Card.astro` (with `href`), `NextSteps.astro` | `Grid.astro`, `ProcessGrid.astro`, `TickList.astro` |

Both take `tone="dark" | "light"`, because either can land on a navy or a paper
section and the hairline has to come from the right palette.

`ProcessGrid` is the sequence variant: numbered cells, no arrows. Anything that
is a series of steps — "How it runs", the joined-up routes, the customer-analysis
process — uses it, and none of them look like buttons any more.

The trap when adding a Grid by hand is a part-filled last row: a `gap-px` over a
coloured background leaves a stray block where a cell would have been.
`Grid.astro` avoids it by having each cell draw its own bottom and right
hairline and pull it back a pixel, so the count never matters. Use the component
rather than rebuilding the pattern.

## Structure

```
src/
  assets/brand/     logos, ribbon device, icons
  assets/images/    photography
  components/       ~15 components; ContentPage.astro drives product + capability pages
  content/          markdown — articles and case studies
  content.config.ts collection schemas
  data/             structured content (see table above)
  layouts/          Layout.astro — head, header, footer, skip link
  pages/            routes; [outcome].astro renders the six root-level outcome pages
  styles/global.css design tokens + component classes
```

## What isn't built yet

See `OUTSTANDING.md`. In short: `/resources/`, `/events/`, interactive diagnostics
and real case-study content are phase 2. Every one of them has a
route reserved or a placeholder on the page that will hold it.
