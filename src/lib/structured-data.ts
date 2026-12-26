import { SITE_URL } from "../config/site";
import { profile } from "../data/profile";

const PERSON_ID = `${SITE_URL}/#person`;

export const personJsonLd = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: "Muhammed Emir Aydın",
  alternateName: profile.name,
  jobTitle: profile.title,
  description: profile.statement,
  url: SITE_URL,
  image: `${SITE_URL}/emir-portrait-v2.jpg`,
  email: profile.socials.email,
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: "Kütahya Dumlupınar University",
  },
  worksFor: { "@type": "Organization", name: "Nef Ajans" },
  hasCredential: {
    "@type": "EducationalOccupationalCredential",
    name: "AMD ROCm Certified Associate",
    credentialCategory: "certification",
    recognizedBy: { "@type": "Organization", name: "AMD" },
  },
  sameAs: [profile.socials.github, profile.socials.linkedin],
  knowsAbout: [
    "Artificial Intelligence Engineering",
    "Full-Stack Web Development",
    "Developer Tools",
    "Next.js",
    "TypeScript",
    "Python",
    "AMD ROCm",
  ],
};

export const profilePageJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: SITE_URL,
  mainEntity: personJsonLd,
};

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Muhammed Emir Aydın",
  url: SITE_URL,
  inLanguage: "en",
};

export const codexKitJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareSourceCode",
  name: "Codex Engineering Kit",
  description:
    "Open-source toolkit that adds planning, guardrails and verification to OpenAI Codex workflows.",
  url: `${SITE_URL}/projects/codex-engineering-kit`,
  codeRepository: "https://github.com/aydemir0/codex-engineering-kit",
  programmingLanguage: ["Python", "PowerShell"],
  author: { "@type": "Person", "@id": PERSON_ID, name: "Muhammed Emir Aydın", url: SITE_URL },
};
