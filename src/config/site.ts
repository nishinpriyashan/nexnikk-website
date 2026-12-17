export const siteConfig = {
  name: "NexNikk",
  tagline: "Innovate • Intelligence • Infinity",
  description:
    "A creative technology company serving individuals, startups and small businesses with web, software, AI and design solutions.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://nexnikk.com",
  contact: {
    email: "nexnikk@gmail.com",
    /** Replace with real phone number once active (e.g. "+91 98765 43210") */
    phone: "[PHONE_PLACEHOLDER]",
    isPhoneReady: false,
    /** Replace with digits only including country code (e.g. "919876543210") */
    whatsappNumber: "[WHATSAPP_PLACEHOLDER]",
    isWhatsAppReady: false,
    /** Replace with your city/country or "Remote Worldwide" */
    location: "[LOCATION_PLACEHOLDER — Remote & Global]",
  },
  socials: {
    instagram: "https://www.instagram.com/nexnikk.studio/?hl=en",
    linkedin: "[LINKEDIN_PLACEHOLDER]",
    github: "[GITHUB_PLACEHOLDER]",
    x: "[X_PLACEHOLDER]",
  },
  billing: {
    bankName: "[BANK_NAME_PLACEHOLDER]",
    accountHolder: "[ACCOUNT_HOLDER_PLACEHOLDER — NexNikk]",
    accountNumber: "[ACCOUNT_NUMBER_PLACEHOLDER]",
    routingOrSwift: "[SWIFT_IFSC_BRANCH_PLACEHOLDER]",
    instructions:
      "Transfer the invoice amount to the account above and upload your PDF transfer receipt below for manual verification.",
  },
} as const;
