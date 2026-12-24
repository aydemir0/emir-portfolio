// Experience — professional, venture, and internship history (strictly separated from built projects)

export interface ExperienceCertificate {
  track: string;
  id: string;
  href: string;
}

export interface ExperienceEntry {
  company: string;
  kind: "Founder / Venture" | "Engineering Internship" | "AI Engineering Program" | "ICT Internship";
  role: string;
  location?: string;
  date: string;
  points: string[];
  note?: string;
  certificates?: ExperienceCertificate[];
  verifyUrl?: string;
}

export const experience: ExperienceEntry[] = [
  {
    company: "Nef Ajans",
    kind: "Founder / Venture",
    role: "Founder & Full-Stack Developer",
    date: "Jan 2026 – Present",
    points: [
      "End-to-end digital project ownership — requirements through production deployment",
      "Full-stack web architecture, implementation, and technical SEO foundations",
      "Client communication, scope definition, and delivery management",
    ],
  },
  {
    company: "SBA Mühendislik",
    kind: "Engineering Internship",
    role: "Engineering Intern",
    location: "Antalya",
    date: "2026",
    points: [
      "PLC programming and industrial automation workflows",
      "Hardware/software communication and field diagnostics",
      "Industrial control troubleshooting and system verification",
    ],
  },
  {
    company: "FlyRank",
    kind: "AI Engineering Program",
    role: "AI & Frontend Engineering",
    date: "Jul – Aug 2026",
    points: [
      "Applied AI fluency and structured AI engineering workflows in production tasks",
      "Frontend AI capability integration, streaming interface design, and prompt evaluation",
    ],
    note: "Completed two internship tracks: Front-end AI Engineering and AI Fluency",
    certificates: [
      {
        track: "Front-end AI Engineering",
        id: "FR-D11-E912C-7156A",
        href: "/certificates/flyrank-front-end-ai-engineering.pdf",
      },
      {
        track: "AI Fluency",
        id: "FR-D11-F06A3-057E8",
        href: "/certificates/flyrank-ai-fluency.pdf",
      },
    ],
    verifyUrl: "https://internship.flyrank.ai/verify",
  },
  {
    company: "Ditravo",
    kind: "ICT Internship",
    role: "Information & Communication Technologies Intern",
    date: "2026",
    points: [
      "Contributed to applied ICT processes, digital systems operations, and technical support workflows",
    ],
  },
];
