import type { FlagName } from "@/lib/flag-names";
import type { Service } from "@/content/types";

/**
 * ════════════════════════════════════════════════════════════════════
 *  SERVICES (PLAN §5, §6). Read through lib/content.ts, which removes
 *  flagged services when their flag is off.
 *
 *  DRAFT COPY: written in Phase 3 from what PLAN says each service is,
 *  for your review (CONTENT_TODO.md). It describes the work only: no
 *  prices, numbers, results or guarantees. `short` lines are the Hybrid
 *  mockup's, as in data/acts.ts. Prices are Charles's (QUESTIONS.md §10).
 * ════════════════════════════════════════════════════════════════════
 */
export const services: (Service & { flag?: FlagName })[] = [
  {
    slug: "web-design",
    guide: { slug: "what-a-trades-website-should-cost", label: "How much a trades website costs" },
    code: "ACT.01",
    name: "Web Design",
    short: "Sites that look like the work you do: solid, square, built right.",
    problem: "Customers judge you by your site in seconds, mostly on a phone.",
    outcome:
      "A fast custom site built for calls: click-to-call, a short quote form, real photos of your work.",
    result: "More calls from the people already looking.",
    lead: "A website built for how your customers actually find you: on a phone, between other things, ready to call the first business that looks like it knows what it is doing.",
    included: [
      "Design and build for phones first, then desktop",
      "A call button and a short quote form on every page",
      "A page for each service you offer and each area you cover",
      "Your photos of real jobs, set up to load quickly",
      "Domain, hosting and security certificate set up for you",
      "Speed, accessibility and form checks before launch",
    ],
    forWho: [
      "Trades businesses with no site, or one that no longer brings in calls",
      "Owners who want a site they never have to think about",
      "Crews that do good work and need the website to show it",
    ],
    faq: [
      {
        q: "Do I have to write the content?",
        a: "No. We ask about your services, your area and how you work, and turn that into the copy. You review it before anything goes live.",
      },
      {
        q: "Can you work with my current site?",
        a: "We look at it before our first call. Sometimes it makes sense to keep the domain and rebuild, sometimes to start over. We tell you which, and why.",
      },
    ],
    price: "Websites from $1,000",
    priceFrom: "$1,000",
    priceUnit: "per project",
    billing: "one-time",
    system: "Site",
  },
  {
    slug: "local-seo",
    guide: {
      slug: "local-seo-checklist-for-contractors",
      label: "Local SEO checklist for contractors",
    },
    code: "ACT.02",
    name: "Local SEO",
    short: "Found first when someone nearby searches for your trade.",
    problem: "If you're not in the top local results, the next contractor gets the call.",
    outcome: "Service and city pages, search groundwork and a monthly report.",
    result: "Found by people searching nearby.",
    lead: "When someone in your area searches for your trade, local SEO is the work that puts your business in front of them, and gives them a reason to call you instead of the next listing.",
    included: [
      "Your Google Business Profile linked and kept consistent with the site",
      "Service-area pages for the towns you actually work in",
      "Business listings kept consistent across the directories that matter",
      "Technical groundwork: speed, structured data, indexing",
      "A monthly report on calls, form leads and where you show up",
    ],
    forWho: [
      "Businesses that rely on calls from people nearby",
      "Owners whose competitors show up first on the map",
      "Anyone with a good site that nobody is finding",
    ],
    faq: [
      {
        q: "How long before I see results?",
        a: "It depends on your trade, your area and where you start from. We look at that on the first call and tell you what to expect, without promises nobody can keep.",
      },
      {
        q: "Do I need a new website for local SEO?",
        a: "Local SEO comes with every website we build, and the ongoing work is part of Care. If you already have a site you like, ask on the first call: we tell you plainly whether taking it over or rebuilding makes more sense.",
      },
    ],
    // Charles, 2026-12-04: free with every website; the ongoing work is
    // part of Care. Not sold on its own, so it has no price group.
    price: "Local SEO included with every website and Care",
    priceFrom: "Included",
    priceUnit: "with every website and Care",
    includedWith: "Included with every website and Care",
    system: "SEO",
  },
  {
    slug: "google-business-profile",
    guide: {
      slug: "google-business-profile-for-trades",
      label: "Google Business Profile for contractors",
    },
    code: "ACT.03",
    name: "Google Business Profile",
    short: "Your listing on Google and Maps, set up right and kept current.",
    problem: "Most local customers see your Google listing before your website.",
    outcome: "A complete, accurate profile with photos, services, hours and posts kept current.",
    result: "A listing that looks as good as your work.",
    lead: "For a lot of customers, your Google listing is the first thing they see, before your website and before they call. We set it up, keep it accurate and keep it active, so it works for you while you're on the job.",
    included: [
      "A new profile created, or your existing one claimed",
      "Help getting through Google's verification",
      "Categories, services, service areas and hours filled in properly",
      "Real photos of your jobs, crew and equipment added and kept fresh",
      "An easy review link to text to happy customers",
      "Your details checked for unwanted or incorrect edits",
      "Your website and profile kept saying the same thing",
    ],
    forWho: [
      "Trades businesses with no Google listing yet",
      "Owners with a profile they set up once and never touched again",
      "Service-area businesses that work out of a truck, with no storefront",
    ],
    faq: [
      {
        q: "Who owns the profile?",
        a: "You do. It stays under your business, and we're added as a manager. If you ever stop working with us, you keep the profile, the photos and the reviews.",
      },
      {
        q: "I don't have a storefront. Can I still have a profile?",
        a: "Yes. Google calls this a service-area business. Your home address stays hidden, and the profile lists the towns you work in instead.",
      },
      {
        q: "Can you get rid of bad reviews?",
        a: "Not just because they're negative. We can help you report reviews that break Google's policies, and help you write a calm, professional reply to the rest. Google makes the final call.",
      },
      {
        q: "Can you guarantee the top spot on the map?",
        a: "No, and be careful of anyone who does. Where you show up depends on things like distance from the person searching. We make sure your profile is complete, accurate and active.",
      },
      {
        q: "Do I need a website too?",
        a: "A profile works on its own, but it works better when it links to a site that backs it up. If you don't have one, we can build that too.",
      },
    ],
    // Charles, 2026-11-23: also starting at $100 a month.
    price: "Google Business Profile from $100/mo",
    priceFrom: "$100",
    priceUnit: "per month",
    billing: "monthly",
    system: "Google Business Profile",
  },
  {
    // Charles, 2026-11-25: basics included with every website; add-ons
    // from $500 each, one-time. CTL is the example of major integrations.
    slug: "integrations",
    code: "ACT.04",
    name: "Integrations",
    short: "Your site connected to the tools your business runs on.",
    problem: "Leads get typed by hand into three different places.",
    outcome: "Your site connected to the tools you already run: booking, CRM, invoicing.",
    result: "Hours back every week, and nothing lost.",
    lead: "A website does more when it plugs into the rest of the business: customers book a time, quote requests land where you'll see them, and your Google reviews do some of the selling. Every site we build comes with the basics connected. Bigger hookups are added when you need them.",
    included: [
      "Online booking built into the site, with Calendly or Cal.com",
      "Quote and contact forms sent straight to your email",
      "Spam protection on every form",
      "Your Google reviews, map and Business Profile linked from the site",
    ],
    addOns: [
      "Form leads sent into your CRM or a spreadsheet",
      "Online deposits and invoice payments",
      "Financing calculators or lender links",
      "Custom tools, such as a hiring portal or a project gallery you can update",
    ],
    forWho: [
      "Owners who want bookings and quote requests without phone tag",
      "Businesses that take deposits or offer financing",
      "Anyone copying leads from email into another system by hand",
    ],
    faq: [
      {
        q: "What comes with every website?",
        a: "Online booking, quote and contact forms sent to your email, spam protection, and your Google reviews, map and profile linked from the site. There's no extra charge for those.",
      },
      {
        q: "What does an add-on cost?",
        a: "From $500 each, one-time. We quote it after the call, once we know which tools you use and what they need to do.",
      },
      {
        q: "Do I pay for the tools themselves?",
        a: "Yes, directly. Plans like Calendly or Cal.com, card fees from Stripe or Square, and CRM subscriptions are billed to you by the provider. The accounts are yours; we set them up and connect them.",
      },
      {
        q: "I already use a tool. Can you connect it?",
        a: "Usually. We look at what you have on the first call, connect it where we can, and tell you plainly if it can't do what you need.",
      },
    ],
    price: "Integration add-ons from $500",
    priceFrom: "$500",
    priceUnit: "per add-on, one-time",
    billing: "one-time",
    pricingNote: "Booking, forms and Google reviews come with every website.",
    system: "Integrations",
  },
  {
    // 🚩 FEATURE_AUTOMATIONS. The full page (modules detail, the demo)
    // is Phase 4; this entry gives it a card, a sub-page and a price.
    slug: "automations",
    code: "ACT.05",
    name: "Automations",
    short: "Every form and missed call gets a reply in seconds.",
    problem: "Most leads hire whoever replies first.",
    outcome: "Instant replies, owner alerts and follow-ups, on every form and missed call.",
    result: "Every lead answered in seconds.",
    lead: "Leads go cold while you are on a roof or under a sink. Automations reply to every form and missed call for you, alert you right away, and keep the lead warm until you can call back.",
    included: [
      "Form capture from your website",
      "An instant text to the customer when they reach out",
      "An alert to you with the lead's details",
      "Missed-call text-back",
      "A dashboard of every lead and where it stands",
      "Escalation when a lead has not been answered",
    ],
    forWho: [
      "Owners who can't answer the phone while they're on a job",
      "Businesses losing leads to whoever calls back first",
    ],
    faq: [],
    price: "Automations from $500/mo",
    priceFrom: "$500",
    priceUnit: "per month",
    billing: "monthly",
    system: "SMS",
    flag: "automations",
  },
  {
    slug: "care",
    code: "ACT.06",
    name: "Care",
    short: "Hosting, domain, security, fixes and local SEO, handled. Comes with every website.",
    problem: "Sites break, certificates expire and domains lapse when nobody is watching.",
    outcome: "Hosting, domain, security, fixes and local SEO handled for you.",
    result: "A site you never have to think about.",
    lead: "Care is the work after launch, and it comes with every website: keeping your site online, secure, current and showing up in local search. The domain renews, the certificate stays valid, and when something breaks you have one person to call.",
    included: [
      "Hosting on Cloudflare",
      "Domain and DNS managed",
      "Security certificate, auto-renewed",
      "Backups and version history",
      "Uptime watched",
      "Troubleshooting when something breaks",
      "Small content changes",
      "Monthly speed check",
      "Service-area pages for the towns you work in",
      "A monthly report on calls, leads and where you show up",
    ],
    careIncludes: [
      "Hosting on Cloudflare",
      "Domain and DNS managed",
      "Security certificate, auto-renewed",
      "Backups and version history",
      "Uptime watched",
      "Troubleshooting when something breaks",
      "Small content changes",
      "Monthly speed check",
      "Service-area pages for the towns you work in",
      "A monthly report on calls, leads and where you show up",
    ],
    forWho: [
      "Owners who would rather not deal with hosting, domains or renewals",
      "Businesses whose site was built by someone they can no longer reach",
      "Anyone who wants small changes made without learning a website editor",
    ],
    faq: [
      {
        q: "Do I need Care if you built my site?",
        a: "Yes. Care comes with every website I build, because a site needs hosting, renewals and fixes to keep working, and local SEO is part of it now. You still own the site, the domain and everything on it.",
      },
      {
        q: "Can you take over a site someone else built?",
        a: "Often, yes. We look at how it is built and hosted first, and tell you plainly whether it makes sense to look after it or move it.",
      },
    ],
    // Charles, 2026-12-04: $100 a month, required with every website,
    // and now includes the local SEO work.
    price: "Care $100/mo, with every website",
    priceFrom: "$100",
    priceUnit: "per month",
    billing: "monthly",
    fixedPrice: true,
    requiredNote: "Required with every website",
    system: "care",
  },
];

/** The overview note (PLAN §5 Services), per flag state. */
export const combineNote = {
  off: "Most clients combine them: a site worth finding, the local search work that gets it found, a Google listing kept current, and the tools it all connects to.",
  on: "Most clients combine them: a site worth finding, the local search work that gets it found, a Google listing kept current, the tools it all connects to, and automations that answer every lead.",
};
