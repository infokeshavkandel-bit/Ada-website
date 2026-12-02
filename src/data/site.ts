// ---------------------------------------------------------------------------
// Edit this file to change contact details, prices, team and integrations.
// ---------------------------------------------------------------------------

export const site = {
  name: 'Anchor Digital Agency',
  short: 'Anchor',
  tagline: 'Product design and engineering studio',
  city: 'Kathmandu, Nepal',
  url: 'https://anchordigitalagency.com.np',
  email: 'info@anchordigitalagency.com.np',
  // Add once you have them. Empty values are hidden on the site.
  phone: '',
  whatsapp: '', // digits only, e.g. 9779800000000
  linkedin: '',
  clutch: '',
  // Cal.com or Calendly link for the 15-minute intro call. When empty, the
  // header button reads "Send a brief" and goes to the contact form instead.
  bookingUrl: 'https://cal.com/keshav-kandel-otejt7/15min',
  // Where the contact and teardown forms send submissions.
  // Now (2026-12-02): Web3Forms, emails each lead to anchordigitalagency@gmail.com, because the
  // n8n cloud trial ended. After n8n moves to Oracle, switch back to
  // 'https://<oracle-n8n-address>/webhook/ada-lead' and clear formAccessKey.
  // Before: the n8n "ADA lead intake" workflow (speed check, AI talking points, HubSpot,
  // ClickUp "Needs Keshav" task, confirmation email). This URL changes when n8n moves to
  // self-hosting: update it here then.
  // Fallback: Web3Forms ('https://api.web3forms.com/submit' plus a free access key below).
  // If the endpoint fails, the form shows visitors a brief to copy and email instead.
  formEndpoint: 'https://api.web3forms.com/submit',
  formAccessKey: '65013011-538a-42d0-810a-548239518956',
  // Studio hours in Kathmandu time, used by the live overlap clock.
  hours: { start: 10, end: 19 },
  foundingSlots: 3,
};

export type Currency = 'USD' | 'GBP' | 'AUD';
export const currencies: Currency[] = ['GBP', 'USD', 'AUD'];
export const symbols: Record<Currency, string> = { USD: '$', GBP: '£', AUD: 'A$' };

// "From" prices per currency. These are deliberate list prices, not live FX.
type Price = Record<Currency, number>;
const p = (USD: number, GBP: number, AUD: number): Price => ({ USD, GBP, AUD });

export interface Package {
  id: string;
  name: string;
  group: 'Websites' | 'Products' | 'AI' | 'Ongoing';
  summary: string;
  includes: string[];
  timeline: string;
  from: Price | null;
  unit?: string;
  featured?: boolean;
}

export const packages: Package[] = [
  {
    id: 'teardown', name: 'Website teardown', group: 'Websites',
    summary: 'A recorded video walk-through of your current site with the three fixes worth doing first.',
    includes: ['10-minute video review', 'Speed, UX, SEO and accessibility notes', 'Three quick wins you can ship this week'],
    timeline: '48 hours', from: null,
  },
  {
    id: 'launch', name: 'Launch page', group: 'Websites',
    summary: 'One high-converting page for a product, campaign or waitlist.',
    includes: ['Conversion copy support', 'Analytics and CRM-connected form', 'Core Web Vitals and WCAG 2.2 AA at launch'],
    timeline: '7–10 days', from: p(1500, 1200, 2300),
  },
  {
    id: 'growth', name: 'Growth site', group: 'Websites', featured: true,
    summary: 'A 5–10 page marketing site your team can edit, built to rank and convert.',
    includes: ['Brand-aligned UI and design system', 'Framer or Webflow CMS with blog', 'SEO, schema and analytics set up', '3 months of website care included'],
    timeline: '3–5 weeks', from: p(5000, 4000, 7500),
  },
  {
    id: 'custom', name: 'Custom site', group: 'Websites',
    summary: 'Headless Next.js or Astro build for sites that need speed, integrations or scale.',
    includes: ['Custom design system', 'Sanity or Payload CMS', 'Integrations and multilingual support', '3 months of website care included'],
    timeline: '6–10 weeks', from: p(15000, 12000, 22500),
  },
  {
    id: 'sprint', name: 'Discovery sprint', group: 'Products', featured: true,
    summary: 'Research, a clickable prototype and a fixed quote for your product, before you commit to a build.',
    includes: ['Stakeholder and user interviews', 'Clickable Figma prototype', 'Technical plan and fixed-price estimate'],
    timeline: '1–3 weeks', from: p(3000, 2400, 4500),
  },
  {
    id: 'mvp', name: 'MVP build', group: 'Products',
    summary: 'Web or mobile product designed, built and shipped in fixed-price milestones.',
    includes: ['TypeScript, Next.js, React Native or Flutter', 'CI, automated tests and code review', 'Weekly demos and written status'],
    timeline: '8–16 weeks', from: p(15000, 12000, 22500),
  },
  {
    id: 'ai-audit', name: 'AI automation audit', group: 'AI',
    summary: 'A map of the workflows where AI saves real hours, with an ROI case for each.',
    includes: ['Workflow mapping sessions', 'ROI estimate per use case', 'Build plan and cost'],
    timeline: '1–2 weeks', from: p(1500, 1200, 2300),
  },
  {
    id: 'ai-build', name: 'AI build', group: 'AI',
    summary: 'Assistants, RAG search over your documents, and n8n or Make automations.',
    includes: ['OpenAI or Claude models', 'Evaluation set before launch', 'You own the accounts and pay API usage directly'],
    timeline: '3–8 weeks', from: p(5000, 4000, 7500),
  },
  {
    id: 'care', name: 'Website care', group: 'Ongoing',
    summary: 'Updates, backups, uptime monitoring and small edits each month.',
    includes: ['Uptime and speed monitoring', 'Up to 3 hours of edits', 'Monthly report'],
    timeline: 'Monthly', from: p(300, 250, 450), unit: '/mo',
  },
  {
    id: 'retainer', name: 'Product retainer', group: 'Ongoing',
    summary: 'A steady design and engineering team for iteration, experiments and new features.',
    includes: ['Reserved capacity each month', 'CRO experiments and new pages', 'Roll over unused hours once'],
    timeline: 'Monthly', from: p(2000, 1600, 3000), unit: '/mo',
  },
  {
    id: 'pod', name: 'Dedicated pod', group: 'Ongoing',
    summary: 'Designers and engineers who work as part of your team, managed by us.',
    includes: ['Per person, per month', 'Your tools and rituals', 'Replace anyone within two weeks'],
    timeline: 'Monthly', from: p(3000, 2400, 4500), unit: '/person/mo',
  },
];

export const team = [
  { name: 'Keshav Kandel', role: 'CEO, accounts and strategy' },
  { name: 'Prasiddha Ghimire', role: 'CTO, architecture and code review' },
  { name: 'Prayash Yogi', role: 'Product and UI design' },
  { name: 'Kabindra Upreti', role: 'Web engineering' },
  { name: 'Dikshit Poudel', role: 'Web and growth marketing' },
  { name: 'Bishal Kandel', role: 'Mobile engineering' },
  { name: 'Rupesh Neupane', role: 'Mobile engineering' },
  { name: 'Prasamsha Adhikari', role: 'Operations and delivery' },
];

export const nav = [
  { href: 'services/websites', label: 'Websites' },
  { href: 'services/product', label: 'Products' },
  { href: 'services/ai', label: 'AI' },
  { href: 'work', label: 'Work' },
  { href: 'pricing', label: 'Pricing' },
  { href: 'about', label: 'About' },
];

// Lab results for this site's homepage. Re-run `npm run measure` after changes.
export const selfMetrics = {
  date: '2026-11-04',
  tool: 'Lighthouse 12.8, mobile emulation, simulated slow 4G',
  performance: 100,
  accessibility: 100,
  lcp: '0.8 s',
  tbt: '40 ms',
  cls: '0.01',
  weight: '98 KB',
};
