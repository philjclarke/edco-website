/*
  Site-level content. Everything here is a candidate CMS "singleton" —
  global settings, navigation, footer. Kept in one place so that when a CMS
  is chosen this becomes one document rather than a hunt through templates.
*/

export const site = {
  name: 'The Education Company',
  shortName: 'EdCo',
  category: 'Education Intelligence & Engagement',
  primaryCta: { label: 'Tell us what you’re trying to achieve', href: '/contact/' },
  secondaryCta: { label: 'See how EdCo works', href: '/#how-edco-works' },
  /**
   * Whether search engines may index the site. Off until launch: robots.txt
   * turns every crawler away and every page carries a noindex tag. Set to
   * true on launch day.
   */
  indexable: false,
} as const;

/**
 * Tracking, carried over from the current site so EdCo's reports carry on
 * unbroken. It runs only on the live address (the `site` in astro.config.mjs),
 * so it starts by itself when the domain moves over; kairos, vercel.app and
 * Prismic previews send nothing. See Analytics.astro.
 */
export const analytics = {
  /** EdCo's Google tag. It also feeds their GA4 property, G-6JDGTEGX7Y,
      linked in Google's own settings rather than here. */
  googleTag: 'AW-992802190',
  /** The Google Ads conversion the old contact form sent on success. */
  contactConversion: 'AW-992802190/1Dh0CJuW7YAYEI7rs9kD',
  /** LinkedIn Insight tag. */
  linkedinPartner: '924786',
};

/* Verify before launch — carried over from the current site. */
export const contact = {
  address: ['Denne Court, Hengist Field', 'Oad Street, Borden', 'Kent', 'ME9 8LT'],
  phone: '01634 766920',
  phoneHref: 'tel:+441634766920',
  email: 'info@educationcompany.co.uk',
};

/* What the footer's sign-up form says people agree to. Dotdigital stores this
   exact wording with each sign-up as their consent record, so change it here
   (not in the footer) and it stays matched. Agreed with EdCo, 19 Nov 2026. */
export const subscribeConsent = 'We’ll email you our latest insights and events. You can unsubscribe at any time.';

export type NavLink = { label: string; href: string; blurb?: string };
export type NavGroup = { label: string; href: string; children?: NavLink[] };

/*
  The main menu is built from Prismic (src/lib/menu.ts). It is deliberately
  outcome-led: the brief is explicit that visitors must not have to
  understand EdCo's org chart to find help, so "What are you trying to
  achieve?" comes before Products. That order is fixed, in
  prismic/pageTypes.ts; what goes under each section is ticked in Prismic.
*/

export const utilityNav: NavLink[] = [
  { label: 'For educators', href: '/for-educators/' },
  { label: 'Search', href: '/search/' },
];

/*
  The footer lists the pages under these main menu sections, in this order,
  each followed by its extra links here.
*/
export const footerExtras: Record<string, NavLink[]> = {
  outcomes_hub: [],
  products_hub: [],
  capabilities_hub: [
    { label: 'All capabilities', href: '/capabilities/' },
  ],
};

export const footerEdCo: { heading: string; links: NavLink[] } = {
  heading: 'EdCo',
  links: [
    { label: 'About EdCo', href: '/about/' },
    { label: 'Our people', href: '/about/our-people/' },
    { label: 'Insights & opinion', href: '/insights/' },
    { label: 'Agencies & partners', href: '/agencies-and-partners/' },
    { label: 'For educators', href: '/for-educators/' },
    { label: 'Contact', href: '/contact/' },
  ],
};
