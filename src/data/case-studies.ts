export type ProjectStatus = "active" | "project" | "experimental" | "archived";

export interface CaseStudyData {
  slug: string;
  title: string;
  subtitle: string;
  status: ProjectStatus;
  overview: string;
  problem?: string;
  goal?: string;
  architecture?: {
    description: string;
    flow: string[];
    providers?: string[];
  };
  features?: {
    title: string;
    description: string;
  }[];
  engineeringChallenges?: {
    title: string;
    issue: string;
    fix: string;
  }[];
  engineeringDecisions?: {
    decision: string;
    why: string;
    tradeoff?: string;
  }[];
  security?: string[];
  verification?: string[];
  learnings?: string[];
  links: {
    github?: string;
    live?: string;
  };
}

export const caseStudies: CaseStudyData[] = [
  {
    slug: "hit-ai",
    title: "Hit.AI",
    subtitle: "AI Career Assistant",
    status: "active",
    overview: "An AI career assistant combining streaming, structured analysis, tool-driven workflows and job application prioritization.",
    problem: "Career tools often give generic advice and opaque scores, leaving candidates guessing why they weren't matched.",
    goal: "Build an evidence-based AI career assistant that can analyze structured career information reliably and provide useful UI states.",
    architecture: {
      description: "Server-side route handler receives user input and passes it through the Vercel AI SDK to Groq. Typed tool schemas define the output contract, which the model fills and the server returns as structured data rendered as Generative UI.",
      flow: [
        "User Input / Job Posting",
        "Next.js Server Action",
        "Vercel AI SDK",
        "Groq",
        "Tool Execution",
        "Structured Output",
        "Generative UI"
      ],
      providers: ["Groq (primary)", "Demo fallback"]
    },
    features: [
      {
        title: "Generative UI",
        description: "Structured tool outputs are rendered as typed UI rather than untrusted loose text, ensuring reliable visual state."
      },
      {
        title: "Job Application Prioritizer Agent",
        description: "Analyzes candidate profile data against job postings. Inspects requirements, compares via AI, and recommends Apply / Maybe / Skip with confirmed matches, gaps, and next actions."
      },
      {
        title: "Reliability Engineering",
        description: "Handles mid-stream failure states, rate limits, and slow-response states with deterministic sabotage testing, resilience mechanisms, and fallback behavior."
      }
    ],
    engineeringChallenges: [
      {
        title: "AI SDK v7 Tool Schema Issue",
        issue: "Old `parameters` usage caused real Groq tool-calling failure.",
        fix: "Fixed using the newer `tool({ inputSchema, execute })` pattern."
      },
      {
        title: "Next.js Server Action Schema Export",
        issue: "Exporting a Zod schema from a `'use server'` file triggered: \"A 'use server' file can only export async functions, found object.\"",
        fix: "Schema definition moved to a pure module outside the server action file."
      }
    ],
    engineeringDecisions: [
      {
        decision: "Structured output",
        why: "Predictable UI contracts"
      },
      {
        decision: "Provider fallback",
        why: "App remains usable without one specific provider"
      },
      {
        decision: "Server-side provider selection",
        why: "Keeps API credentials out of the browser"
      }
    ],
    security: [
      "Prompt injection protection from job-posting text",
      "Evidence-only candidate claims (no fabricated experience)",
      "No hiring prediction or fake score mechanisms"
    ],
    verification: [
      "Automated tests (Vitest)",
      "Linting and Type Checking",
      "Manual deployment scenarios"
    ],
    learnings: [
      "AI features still require ordinary software engineering discipline",
      "Structured interfaces make AI features more reliable",
      "Failure states need to be designed intentionally",
      "Testing real integration paths reveals issues mocks miss"
    ],
    links: {
      github: "https://github.com/aydemir0/Hit-the-Target---Hit.AI",
      live: "https://hit-ai.vercel.app/prioritize"
    }
  },
  {
    slug: "emirs-galaxy",
    title: "Emir's Galaxy",
    subtitle: "Interactive 3D Portfolio",
    status: "experimental",
    overview: "An experimental 3D web portfolio built with Next.js, React Three Fiber, and Three.js—combining orbital spatial navigation, procedural geometry, and progressive WebGL fallbacks.",
    goal: "Explore how spatial 3D storytelling can present software engineering work memorably while preserving device compatibility, bundle isolation, and reduced-motion accessibility.",
    features: [
      {
        title: "Spatial 3D Environment & Navigation",
        description: "An interactive orbital layout built with Next.js and React Three Fiber where project nodes live inside a navigable 3D scene."
      },
      {
        title: "Capability Detection & Reduced-Motion Fallback",
        description: "Detects WebGL support, low-power hardware constraints, and `prefers-reduced-motion` preferences to degrade gracefully to a clean static experience."
      }
    ],
    engineeringChallenges: [
      {
        title: "Performance & Bundle Isolation",
        issue: "Balancing rich 3D WebGL rendering with initial page-load speed and usability across varied client GPUs.",
        fix: "Isolated Three.js chunks via asynchronous dynamic imports, minimized draw calls and geometry complexity, and added error boundaries around the WebGL canvas."
      }
    ],
    learnings: [
      "Creative frontend experimentation with React Three Fiber and Three.js",
      "WebGL capability detection and progressive enhancement constraints",
      "Interaction design and camera ergonomics in spatial 3D contexts",
      "Keeping heavy graphics bundles isolated from core document routes"
    ],
    links: {
      github: "https://github.com/aydemir0/emirin-galaksisi",
      live: "https://emirin-galaksisi.vercel.app"
    }
  }
];
