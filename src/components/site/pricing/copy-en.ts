import type { PricingCopy } from "./copy-fr";

/** Textes anglais de la page Tarifs : mêmes clés que `copy-fr.ts`. */
export const PRICING_COPY_EN: PricingCopy = {
  metaTitle: "Pricing: website, CRM, maintenance, SEO, social | Sitekept",
  metaDescription: (site, siteCrm) =>
    `Sitekept prices: website ${site}, website + CRM ${siteCrm}, maintenance, SEO / GEO, social media and ads. Billed monthly or yearly.`,
  h1: "Pricing",
  lead: (annualDiscount) =>
    `Every price, in one place. A website is paid once. Maintenance, SEO and social media posts are subscriptions: monthly with no commitment, or yearly, paid in one go with ${annualDiscount} off. Social media automation is paid once.`,

  indexLabel: "Pricing contents",
  indexItems: {
    sites: "Websites",
    maintenance: "Maintenance",
    seo: "SEO / GEO / AEO",
    reseaux: "Social media",
    pubs: "Paid ads",
  },
  conditionsLine: {
    before: "Timelines, payment and the details of each offer:",
    link: "read the Terms of sale",
  },

  choose: "Choose this offer",
  learnMore: "Learn more",
  learnMoreAbout: (offer) => ` about the ${offer} offer`,
  actionFor: (action, offer) => `${action}: ${offer}`,
  included: "included",
  notIncluded: "not included",
  featureColumn: "What is included",
  priceRow: "Price",
  conditionsLinkLabel: (section) => `${section} in the Terms of sale`,

  sites: {
    title: "Websites",
    caption:
      "The three website offers, line by line. Each offer includes everything in the one before it.",
    deliveryLabel: "Delivery",
    delivery: (days) => `Delivered in ${days}`,
    quoteNote: "Timeline and scope set by the quote",
    payment: (deposit) =>
      `Payment for websites and the CRM: ${deposit} when you order, the balance on delivery.`,
    paymentLink: "Payment",
    examplesSummary: "AI and custom builds: examples of what we set up",
    examples: [
      "WhatsApp agents",
      "configurable call agents",
      "AI connected to the CRM",
      "workflows for quotes, follow-ups and invoices",
      "email sorting",
      "an assistant on the website",
      "ad analysis",
    ],
    examplesNote:
      "Each project gets its own quote, drawn up after a call. Usage costs (AI, WhatsApp, call minutes, etc.) are paid separately, by you.",
    optionKicker: "Add-on",
    optionTitle: "Add immersive 3D",
    optionPrice: (price) => `${price} in 3D`,
  },

  billing: {
    title: "Subscriptions: monthly or yearly",
    legend: "Subscription payment",
    monthly: "Monthly",
    annual: (discount) => `Annual −${discount}`,
    help: (discount) =>
      `With annual payment, you pay for the year in one go, with a ${discount} discount. It applies to maintenance, SEO / GEO / AEO and the content packs; not to ads, social media automation or websites.`,
    link: "Annual payment",
    equivalent: (perMonth) => `that is ${perMonth}, paid in one go`,
  },

  maintenance: {
    title: "Maintenance (optional)",
    lead: "No commitment, and you can cancel each month, unless you choose annual payment.",
    caption:
      "The three maintenance plans, line by line. Each plan includes everything in the one before it.",
    notes: [
      "A change means an edit to an existing page: a text, an image, a price, opening hours. A new page or a new feature is quoted separately.",
      "Changes not used within the month are lost. The Essential plan does not cover CRM maintenance.",
    ],
    link: "Maintenance",
  },

  seo: {
    title: "SEO / GEO / AEO",
    lead: "The groundwork for your visibility on Google and in AI answers.",
    includes: [
      "Technical monitoring of the website",
      "One optimised page or article per month",
      "Monthly report",
    ],
    note: "No ranking is guaranteed, neither on Google nor in AI answers: we commit to the work. There is no minimum term.",
    link: "SEO / GEO / AEO",
  },

  reseaux: {
    title: "Social media",
    automation: {
      title: "Automation: you create your content",
      setup: (days) => `Set up in ${days}`,
      includes: (months) => [
        "Your Facebook, Instagram and TikTok pages created",
        "A publishing interface, with AI",
        "AI with human approval: you approve every piece of content and every post",
        `${months} months of maintenance of the tool, free`,
      ],
    },
    packs: {
      title: "Content created by the agency",
      lead: "On all your networks, with your pages created for free.",
      caption:
        "The three content packs, line by line. Each pack includes everything in the one before it.",
      notes: [
        "A post means one visual and its text, which you approve before it is published. Posts not used within the month are lost.",
        "The packs have no commitment, and the ad budget is never included.",
      ],
    },
    link: "Social media",
  },

  pubs: {
    title: "Paid ads management",
    or: (rate) => `or ${rate} of the ad budget, if that amount is higher.`,
    exampleTitle: "Example",
    exampleBudget: "of ad budget in the month",
    exampleRate: "of the budget",
    exampleFee: "of management for that month",
    points: [
      "You pay the ad budget directly to the platforms.",
      "The ad accounts stay in your name.",
      "Ad visuals are included.",
      "Billed monthly, at the start of the month, with no commitment. Annual payment does not apply.",
    ],
    note: "No results are guaranteed: we commit to the management.",
    link: "Paid ads",
  },

  conditions: {
    title: "It is all written in the Terms of sale",
    text: "Timelines, payment and exactly what each offer includes are set out there.",
    button: "Read the Terms of sale",
    anchorsLabel: "Jump straight to",
    anchors: {
      delais: "Timelines",
      paiement: "Payment for websites and CRMs",
      "paiement-annuel": "Annual payment",
      maintenance: "Maintenance",
      "seo-geo": "SEO / GEO / AEO",
      reseaux: "Social media",
      pubs: "Paid ads",
    },
  },
};
