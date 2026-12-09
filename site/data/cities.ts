import type { Faq } from "@/content/types";

/**
 * ════════════════════════════════════════════════════════════════════
 *  CITY PAGES (PLAN §5 /areas/[city], §6 cities.ts).
 *
 *  "Each page needs genuinely unique content … If unique content isn't
 *  available yet, only publish the cities that have it." So a city is
 *  published only when `ready` is true, which means its fields below are
 *  real, local and different from every other city's. Until then:
 *  production doesn't emit it or link it, and preview builds show it
 *  marked as a draft so the template can be reviewed.
 *
 *  Written from Charles's answers (2026-11-22). The work is remote, so
 *  these pages rest on real local projects and on his read of how local
 *  businesses show up online. No invented statistics or local claims.
 * ════════════════════════════════════════════════════════════════════
 */
export type City = {
  /** Must match a city in site.config.ts serviceArea.cities. */
  name: string;
  ready: boolean;
  /** Search result description, unique to this town (under 160 characters). */
  description?: string;
  /** Opening paragraph, about this town specifically. */
  intro: string;
  /** What the trades market looks like here. */
  market: string;
  /** Work nearby: projects or clients (with permission), or omit. */
  work?: string;
  /** Link to that work when it has no case study here. */
  workLink?: { label: string; href: string };
  /**
   * The case study from this town (its file name in content/work). Its
   * card appears only in builds where that case study is itself visible.
   */
  caseSlug?: string;
  /** Trades most worth reaching here. */
  trades: string[];
  /**
   * Questions answered from this town's own work, so no two city pages
   * share an FAQ. Every answer rests on a case study or Charles's
   * answers: no invented local claims.
   */
  faq?: Faq[];
  /** Blog posts (file names in content/blog) most useful to trades here. */
  guides?: string[];
  /**
   * What's specific to this town. Each item is either a fact checked
   * against its linked public source, or Charles's own experience (no
   * source). Facts researched and checked 2026-12-08; Charles's answers
   * recorded the same day. Never add one without a source or his word.
   */
  local?: { title: string; body: string; sources?: { label: string; href: string }[] }[];
};

const draft = (name: string): City => ({
  name,
  ready: false,
  intro: `[PLACEHOLDER: what's specific about ${name} for trades businesses]`,
  market: `[PLACEHOLDER: the ${name} market: growth, housing, storm season, competition]`,
  work: `[PLACEHOLDER: work in or near ${name}, if any]`,
  trades: [`[PLACEHOLDER: trades to reach in ${name}]`],
});

export const cities: City[] = [
  {
    name: "Lafayette",
    ready: true,
    description:
      "Lafayette-based web design and local SEO for trades businesses, from a UL Lafayette computer science senior who grew up working jobs with his father.",
    intro:
      "Digital Haptics is based in Lafayette. I'm a computer science senior at UL Lafayette, and I build websites for the trades I grew up working around.",
    market:
      "Lafayette is the center of Acadiana, so a trade here is competing with every company that serves the area. A lot of good businesses still rely on word of mouth, a Facebook page or a site from years ago. When a customer searches instead of asking a neighbor, the company that shows up clearly gets the call.",
    // Named with Matt's OK, confirmed by Charles 2026-11-23.
    work: "We built the website for Matt Guidry Video & Animation, a Louisiana video producer whose work covers logo animation, documentary and motion graphics.",
    workLink: { label: "Read the case study", href: "/work/matt-guidry-video/" },
    caseSlug: "matt-guidry-video",
    trades: ["Roofing", "Plumbing", "HVAC", "General contracting", "Dirt work"],
    faq: [
      {
        q: "Is Digital Haptics based in Lafayette?",
        a: "Yes. Digital Haptics is based in Lafayette and run by Charles Meyers, a computer science senior at UL Lafayette who grew up working jobs with his tradesman father.",
      },
      {
        q: "Which towns around Lafayette do you work in?",
        a: "Lafayette, Broussard, Youngsville, Scott, Carencro, New Iberia and Breaux Bridge. We meet most clients in Lafayette, and work with the rest by phone and online.",
      },
      {
        q: "Do you only build sites for trades?",
        a: "Trades come first, but Lafayette needs all kinds of sites: shops, coffee spots, online stores and more. We also built a one-page portfolio for Matt Guidry, a Louisiana video producer, with his showreel up front and a project-brief form.",
      },
    ],
    local: [
      {
        title: "Where we meet",
        body: "Most of the people we work with, we meet in person: around downtown, along Johnston Street and on the north side of town. Most new work comes from word of mouth and real conversations, not ads.",
      },
      {
        title: "The south side keeps building",
        body: "Lafayette Consolidated Government is building a $2.9 million bridge over Isaac Verot Coulee to connect The Vineyard and Sonoma Gardens subdivisions, due in November 2027. New streets and neighborhoods bring new homeowners searching for roofers, plumbers and builders.",
        sources: [
          {
            label: "Lafayette Consolidated Government, Oct 2026",
            href: "https://www.lafayettela.gov/news/posts/29m-frem-boustany-extension-bridge-under-construction/",
          },
        ],
      },
      {
        title: "A face-to-face town",
        body: "Every April, Festival International fills downtown Lafayette for five days, with no ticket needed; 2026 was its 40th year. Business here still runs on knowing people, and a good website is what someone checks after they hear your name.",
        sources: [
          {
            label: "Festival International de Louisiane",
            href: "https://www.festivalinternational.org/home-2026",
          },
        ],
      },
    ],
    guides: [
      "how-to-hire-a-web-designer",
      "local-seo-checklist-for-contractors",
      "how-contractors-get-more-leads-online",
    ],
  },
  {
    name: "Broussard",
    ready: true,
    description:
      "Web design and local SEO for Broussard trades, including a 20-plus-page roofing site demo with booking, financing tools and a local weather radar.",
    intro:
      "Broussard sits just southeast of Lafayette, and its contractors work across the whole area. A site for a company here has to do more than list services.",
    market:
      "For a roofer or general contractor, the website is where a homeowner checks you out after a storm, asks about financing and books an inspection. Many local sites were built when the business first went online and haven't kept up with how people search and hire now.",
    work: "We've built a 20-plus-page demo for a Broussard roofer, with booking, financing tools, a hiring portal and a local weather radar.",
    caseSlug: "ctl-pro-construction",
    trades: ["Roofing", "General contracting", "HVAC", "Plumbing"],
    faq: [
      {
        q: "Is the CTL Pro Construction site live?",
        a: "Not yet. It's a working demo of a full rebuild, not CTL's official website. We're in talks with CTL about taking it live.",
      },
      {
        q: "What can a roofing website in Broussard include?",
        a: "The CTL demo shows the range: more than 20 pages, online booking, a hiring portal, a financing portal with payment estimators, a local weather radar and a project gallery the company can update itself.",
      },
      {
        q: "Our site is from when we first went online. Do we need a new one?",
        a: "Not always. If the site still loads fast on a phone and says the right things, fixes may be enough. If it can't show the work you do now or take a lead, a rebuild usually makes more sense.",
      },
      {
        q: "Do you meet Broussard clients in person?",
        a: "Usually in Lafayette, a short drive for most Broussard businesses, or by phone and video call.",
      },
    ],
    local: [
      {
        title: "A city in two parishes",
        body: "Most of Broussard sits in Lafayette Parish, with a small eastern part in St. Martin Parish. It grew from 8,197 people in the 2010 Census to 13,417 in 2020.",
        sources: [
          {
            label: "Wikipedia, citing the 2010 and 2020 Census",
            href: "https://en.wikipedia.org/wiki/Broussard,_Louisiana",
          },
        ],
      },
      {
        title: "Industry on Highway 90",
        body: "South Louisiana's stretch of Highway 90 is known as America's Energy Corridor, and companies like Halliburton have operations in Broussard. Drive in on 90 and it feels like an industrial district; turn off and you're in neighborhoods.",
        sources: [
          {
            label: "southlouisiana.org, energy",
            href: "https://www.southlouisiana.org/key-industry-in-south-louisiana/energy/",
          },
        ],
      },
      {
        title: "Two kinds of customer",
        body: "Businesses that work across the Lafayette area often build in Broussard, between Lafayette, Youngsville and New Iberia. That growth brings work for plumbers, builders, roofers and electricians, so a Broussard site may need to speak to a homeowner and a facility manager.",
      },
    ],
    guides: [
      "new-website-or-redesign",
      "what-a-trades-website-should-cost",
      "what-a-trades-website-needs",
    ],
  },
  draft("Youngsville"),
  {
    name: "Scott",
    ready: true,
    description:
      "Web design and local SEO for Scott, LA trades. One local plumber's simple one-page site has brought in more than 30 new leads since May 2026.",
    intro:
      "Scott sits on the west side of Lafayette, and plenty of its trades serve both. Darren Aucoin's Plumbing is one of them, and its website is our work.",
    market:
      "A Facebook page and a Google listing can carry a local trade for a while, but they leave a customer with little to go on. A site doesn't need to be big to fix that. A clear page, a phone number and a form that reaches you can be enough.",
    work: "We built Darren Aucoin's Plumbing a one-page site with a lead form in May 2026. It has brought in more than 30 new leads since, and we handle its local SEO, hosting and maintenance.",
    caseSlug: "da-plumbing",
    trades: ["Plumbing", "HVAC", "Roofing", "General contracting"],
    faq: [
      {
        q: "What did Darren Aucoin's Plumbing have before the website?",
        a: "A Google Business Profile and a Facebook page that had gone quiet. People who found the business had nowhere current to learn about it or ask for service.",
      },
      {
        q: "How big does a site for a Scott trade need to be?",
        a: "It depends on the work. For Darren Aucoin's Plumbing, one clear page with call and request-service buttons and a lead form was the right size, and it has brought in more than 30 new leads since May 2026.",
      },
      {
        q: "Who looks after the site once it's live?",
        a: "We do, if you want us to. For Darren Aucoin's Plumbing we handle local SEO, hosting and maintenance, so the owner can stay on jobs.",
      },
      {
        q: "Do you meet Scott clients in person?",
        a: "Usually in Lafayette, or by phone. Darren Aucoin's Plumbing, our Scott client, works across Scott, Duson, Carencro and Lafayette, so the site has to reach customers in all of them.",
      },
    ],
    local: [
      {
        title: "Boudin Capital of the World",
        body: "Scott was named the Boudin Capital of the World in 2012. Its logo, Where the West Begins, comes from the 1880 railroad depot that was the first stop for westbound traffic.",
        sources: [{ label: "City of Scott", href: "https://www.cityofscott.org/history-of-scott" }],
      },
      {
        title: "Neighborhoods going up",
        body: "The city lists new subdivisions in progress, including West Village (110 home lots in its first phase alone), Harvest Creek (147 lots) and The Chateaus (112 homes), plus Payton Woods, Berchman Oaks and The Pines. Every new house needs roofing, plumbing, HVAC and dirt work.",
        sources: [
          {
            label: "City of Scott, residential development",
            href: "https://www.cityofscott.org/residental-development",
          },
        ],
      },
      {
        title: "Drainage in progress",
        body: "The city and West Village are building Provost Pond, a regional detention pond, and the dirt work is already done. Drainage, grading and fill are live work in Scott, not an afterthought.",
        sources: [
          {
            label: "City of Scott, residential development",
            href: "https://www.cityofscott.org/residental-development",
          },
        ],
      },
    ],
    guides: [
      "facebook-page-or-website",
      "how-to-get-more-google-reviews",
      "what-a-trades-website-should-cost",
    ],
  },
  draft("Carencro"),
  {
    name: "New Iberia",
    ready: true,
    description:
      "Web design and local SEO for New Iberia trades, from a New Iberia native. See how a local dirt work company went from no web presence to fully handled.",
    intro:
      "I'm from New Iberia, so this one is personal. Some of the best contractors here are the hardest to find online, and fixing that is what we do.",
    market:
      "It's common for an established local company to have no website or Google profile at all. The work speaks for itself in person, but a new customer searching from a phone never sees it. Getting found starts with the basics, done properly and kept up.",
    work: "Coastal Construction Services had no website and no Google Business Profile. We built both, added guide pages, a flood zone lookup and a land buyer's checklist, and we keep it all running for the owner.",
    caseSlug: "coastal-construction-services",
    trades: ["Dirt work", "General contracting", "Roofing", "Plumbing"],
    faq: [
      {
        q: "My company has no website or Google profile. Where do we start?",
        a: "That's where Coastal Construction Services started. We built the branding, the website and the Google Business Profile from nothing, and the site launched in early 2026.",
      },
      {
        q: "Can a website do more than list our services?",
        a: "Yes. Coastal's site has guide pages that answer what people search before hiring, a flood zone lookup and a checklist for new land buyers, plus a quote form and online booking.",
      },
      {
        q: "I don't have time to manage a website. Who runs it?",
        a: "We can run all of it. For Coastal we handle local SEO, hosting, maintenance and the Google Business Profile, so the owner doesn't have to think about any of it.",
      },
      {
        q: "Do you meet New Iberia clients in person?",
        a: "Yes. New Iberia is my hometown and I'm there often, so we can meet in town, or in Lafayette if that's easier.",
      },
    ],
    local: [
      {
        title: "Built up out of the water",
        body: "Growing up here, you learn that flooding can happen almost anywhere. That's why so many houses sit on pads, on stilts or raised a little. Hurricane Ike put parts of the city under several feet of water in 2008, and a high-end EF2 tornado hit the southeast of town in December 2022.",
        sources: [
          {
            label: "Wikipedia, New Iberia",
            href: "https://en.wikipedia.org/wiki/New_Iberia,_Louisiana",
          },
        ],
      },
      {
        title: "Drainage on the parish's agenda",
        body: "Iberia Parish is developing its first-ever Drainage Master Plan, a 20-year roadmap shaped partly by a community flooding survey. The parish and the state's coastal authority are also adding water control structures, including at Stumpy Bayou.",
        sources: [
          {
            label: "Iberia Parish Government",
            href: "https://iberiaparishgovernment.com/drainage-masterplan/",
          },
          {
            label: "Coastal Protection and Restoration Authority",
            href: "https://ap27.coastal.la.gov/projects/south-central-hurricane-protection",
          },
        ],
      },
      {
        title: "Better than its reputation",
        body: "New Iberia gets a harder reputation than it deserves. Iberia Parish leads Louisiana in sugar, the Sugar Cane Festival is one of the best times of the year, and Main Street has some of the finest historic homes you'll see anywhere. Work here still runs on word of mouth and Facebook, so a contractor with a real website stands out.",
        sources: [
          {
            label: "Lafayette Travel, nearby cities",
            href: "https://www.lafayettetravel.com/plan/nearby-cities/",
          },
        ],
      },
    ],
    guides: [
      "google-business-profile-for-trades",
      "why-you-are-not-on-google-maps",
      "local-seo-checklist-for-contractors",
    ],
  },
  draft("Breaux Bridge"),
];
