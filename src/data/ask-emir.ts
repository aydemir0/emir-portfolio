import { profile } from "./profile";

export type Lang = "en" | "tr";

export type Localized = {
  en: string;
  tr: string;
};

export type ComposeIntent = "role" | "project" | "question" | "hello";

export type Action =
  | { type: "link" | "scroll" | "download"; label: Localized; target: string }
  | { type: "compose"; label: Localized; intent: ComposeIntent };

export type EntryCategory =
  | "about"
  | "skills"
  | "projects"
  | "experience"
  | "hiring";

export type Entry = {
  id: string;
  category: EntryCategory;
  question: Localized;
  hook?: Localized;
  answer: Localized;
  keywords?: string[];
  next: string[];
  actions?: Action[];
  status: "published" | "draft";
};

export const CATEGORY_LABELS: Record<EntryCategory, Localized> = {
  about: { en: "About", tr: "Hakkımda" },
  skills: { en: "Skills", tr: "Yetkinlikler" },
  projects: { en: "Projects", tr: "Projeler" },
  experience: { en: "Experience", tr: "Deneyim" },
  hiring: { en: "Working Together", tr: "Birlikte Çalışma" },
};

export const CATEGORY_ORDER: readonly EntryCategory[] = [
  "projects",
  "skills",
  "hiring",
  "experience",
  "about",
];

const CEK_REPO_URL = `${profile.socials.github}/codex-engineering-kit`;

export const ASK_EMIR_ENTRIES: readonly Entry[] = [
  // =========================================================
  // ABOUT
  // =========================================================
  {
    id: "who",
    category: "about",
    question: {
      en: "Who are you?",
      tr: "Sen kimsin?",
    },
    answer: {
      en: "I'm Muhammed Emir Aydın, a final-year Computer Engineering student. I build LLM applications, full-stack products and developer tools, and I care about proving that they work.",
      tr: "Ben Muhammed Emir Aydın, son sınıf Bilgisayar Mühendisliği öğrencisiyim. LLM uygulamaları, full-stack ürünler ve geliştirici araçları yapıyorum. Çalıştıklarını kanıtlamak benim için önemli.",
    },
    keywords: ["bio", "intro", "tanıtım", "kimsin", "emir"],
    next: ["studies", "strengths", "best-project"],
    status: "published",
  },
  {
    id: "studies",
    category: "about",
    question: {
      en: "Where do you study?",
      tr: "Nerede okuyorsun?",
    },
    answer: {
      en: "Computer Engineering at Kütahya Dumlupınar University in Türkiye. I'm in my 4th year and expect to graduate in June 2027.",
      tr: "Kütahya Dumlupınar Üniversitesi'nde Bilgisayar Mühendisliği okuyorum. 4. sınıftayım, Haziran 2027'de mezun olmayı bekliyorum.",
    },
    keywords: ["university", "degree", "graduation", "education", "üniversite", "eğitim", "mezuniyet", "dpu"],
    next: ["age", "thesis", "looking-for"],
    status: "published",
  },
  {
    id: "age",
    category: "about",
    question: {
      en: "How old are you?",
      tr: "Kaç yaşındasın?",
    },
    answer: {
      en: "I was born in August 2004.",
      tr: "Ağustos 2004'te doğdum.",
    },
    keywords: ["born", "birth", "yaş", "doğum"],
    next: ["location", "studies", "community"],
    status: "published",
  },
  {
    id: "location",
    category: "about",
    question: {
      en: "Where are you based?",
      tr: "Nerede yaşıyorsun?",
    },
    answer: {
      en: "Kütahya, Türkiye. I'm open to international opportunities.",
      tr: "Kütahya'dayım. Yurt dışı fırsatlarına açığım.",
    },
    keywords: ["city", "country", "remote", "şehir", "konum", "yurt dışı"],
    next: ["looking-for", "contact", "studies"],
    status: "published",
  },
  {
    id: "community",
    category: "about",
    question: {
      en: "What do you do outside of code?",
      tr: "Kod dışında neler yapıyorsun?",
    },
    answer: {
      en: "I've been active in student communities: media at AIESEC, assistant leader in the English and Erasmus clubs, and event organization in the Animal Husbandry community.",
      tr: "Öğrenci topluluklarında aktif oldum: AIESEC'te medya, English ve Erasmus kulüplerinde lider yardımcılığı, Hayvancılık topluluğunda etkinlik organizasyonu.",
    },
    keywords: ["clubs", "aiesec", "erasmus", "leadership", "topluluk", "kulüp", "liderlik"],
    next: ["hobbies", "experience", "contact"],
    status: "published",
  },
  {
    id: "hobbies",
    category: "about",
    question: {
      en: "What do you enjoy?",
      tr: "Nelerden hoşlanırsın?",
    },
    answer: {
      en: "I love researching new topics, traveling and trying new things. I also enjoy leading people, sharing ideas and helping others think through a decision.",
      tr: "Yeni konuları araştırmayı, gezmeyi ve yeni şeyler denemeyi seviyorum. İnsanlara önderlik etmek, fikir paylaşmak ve karar verirken onlara yardımcı olmak da hoşuma gidiyor.",
    },
    keywords: ["interests", "personal", "hobi", "ilgi alanları", "seyahat"],
    next: ["community", "learning", "who"],
    status: "published",
  },
  {
    id: "languages",
    category: "about",
    question: {
      en: "Which languages do you speak?",
      tr: "Hangi dilleri konuşuyorsun?",
    },
    answer: {
      en: "Turkish is my native language. I read and write technical English and I'm actively improving my speaking. I also know basic German.",
      tr: "Ana dilim Türkçe. Teknik İngilizce okuyup yazıyorum ve konuşmamı aktif olarak geliştiriyorum. Temel düzeyde Almanca da biliyorum.",
    },
    keywords: ["english", "turkish", "german", "spoken", "ingilizce", "türkçe", "almanca", "dil"],
    next: ["learning", "looking-for", "studies"],
    status: "published",
  },

  // =========================================================
  // SKILLS
  // =========================================================
  {
    id: "strengths",
    category: "skills",
    question: {
      en: "What are you best at?",
      tr: "En iyi olduğun alanlar neler?",
    },
    answer: {
      en: "Three things: integrating LLMs into real products, building full-stack web apps with Next.js and TypeScript, and verifying software with tests, evals and guardrails.",
      tr: "Üç alan: LLM'leri gerçek ürünlere entegre etmek, Next.js ve TypeScript ile full-stack web uygulamaları geliştirmek, yazılımı test, eval ve guardrail'lerle doğrulamak.",
    },
    keywords: ["skills", "core", "specialty", "güçlü", "uzmanlık"],
    next: ["stack", "testing", "best-project"],
    status: "published",
  },
  {
    id: "stack",
    category: "skills",
    question: {
      en: "Which technologies do you use?",
      tr: "Hangi teknolojileri kullanıyorsun?",
    },
    answer: {
      en: "Mainly TypeScript, Next.js, React, Node.js and Python. I've also built projects with Flutter, Firebase, C#, .NET, SQL Server, C++ and Arduino.",
      tr: "Ağırlıklı olarak TypeScript, Next.js, React, Node.js ve Python. Flutter, Firebase, C#, .NET, SQL Server, C++ ve Arduino ile de projeler yaptım.",
    },
    keywords: ["tech stack", "languages", "frameworks", "typescript", "python", "react", "nextjs", "flutter", "teknoloji"],
    next: ["ai-experience", "testing", "campus-social"],
    status: "published",
  },
  {
    id: "ai-experience",
    category: "skills",
    question: {
      en: "What have you done with AI?",
      tr: "Yapay zekâ ile neler yaptın?",
    },
    answer: {
      en: "In Hit.AI I worked on streaming chat, typed tool calling, structured output, provider fallback and prompt-injection defenses. In Codex Engineering Kit I work on guardrails, evals and verification for AI-assisted coding.",
      tr: "Hit.AI'da streaming chat, tipli tool calling, structured output, provider fallback ve prompt injection savunmaları üzerinde çalıştım. Codex Engineering Kit'te yapay zekâ destekli kodlama için guardrail, eval ve doğrulama geliştiriyorum.",
    },
    keywords: ["llm", "agents", "ai sdk", "prompt injection", "evals", "yapay zeka"],
    next: ["hit-ai", "cek", "thesis"],
    status: "published",
  },
  {
    id: "testing",
    category: "skills",
    question: {
      en: "How do you test your work?",
      tr: "İşini nasıl test ediyorsun?",
    },
    answer: {
      en: "I use Vitest and Playwright for web work, plus type checking and CI. In Codex Engineering Kit, every public claim is linked to its evidence and its known limits.",
      tr: "Web projelerinde Vitest ve Playwright, bunlara ek olarak type checking ve CI kullanıyorum. Codex Engineering Kit'te her iddia kanıtına ve bilinen sınırlarına bağlı.",
    },
    keywords: ["qa", "vitest", "playwright", "ci", "verification", "kalite", "doğrulama"],
    next: ["cek", "hard-problem", "strengths"],
    status: "published",
  },
  {
    id: "hard-problem",
    category: "skills",
    question: {
      en: "What is the hardest bug you solved?",
      tr: "Çözdüğün en zor hata neydi?",
    },
    hook: {
      en: "The bug that taught me to render only two pages",
      tr: "Bana yalnızca iki sayfa render etmeyi öğreten hata",
    },
    answer: {
      en: "An interactive PDF book reader for a math teacher. Books froze, and scrolling broke while writing with a pen tablet. I learned to cache the PDF before opening it and to re-render only the last two pages in use, instead of redrawing everything.",
      tr: "Bir matematik öğretmeni için yaptığım interaktif PDF kitap okuyucuydu. Kitaplar donuyor, tablet kalemle yazarken kaydırma bozuluyordu. PDF'i açmadan önce önbelleğe almayı ve her şeyi yeniden çizmek yerine yalnızca kullanılan son iki sayfayı render etmeyi öğrendim.",
    },
    keywords: ["debugging", "performance", "pdf", "tablet", "zor problem", "optimizasyon"],
    next: ["testing", "stack", "best-project"],
    status: "published",
  },
  {
    id: "learning",
    category: "skills",
    question: {
      en: "What are you learning now?",
      tr: "Şu an ne öğreniyorsun?",
    },
    answer: {
      en: "LLM evaluation and routing through my thesis, along with better spoken English.",
      tr: "Tezim üzerinden LLM değerlendirme ve routing konularını öğreniyorum. Bir yandan da İngilizce konuşmamı geliştiriyorum.",
    },
    keywords: ["studying", "current focus", "öğrenme", "gelişim"],
    next: ["thesis", "benchmark", "languages"],
    status: "published",
  },

  // =========================================================
  // PROJECTS
  // =========================================================
  {
    id: "best-project",
    category: "projects",
    question: {
      en: "Which project should I look at first?",
      tr: "Önce hangi projene bakmalıyım?",
    },
    answer: {
      en: "Codex Engineering Kit if you care about engineering rigor. Hit.AI if you want to try an AI product right away.",
      tr: "Mühendislik disiplinini görmek istiyorsan Codex Engineering Kit. Hemen deneyebileceğin bir yapay zekâ ürünü istiyorsan Hit.AI.",
    },
    keywords: ["featured", "top project", "portfolio", "en iyi proje", "öneri"],
    next: ["cek", "hit-ai", "galaxy"],
    status: "published",
  },
  {
    id: "cek",
    category: "projects",
    question: {
      en: "What is Codex Engineering Kit?",
      tr: "Codex Engineering Kit nedir?",
    },
    answer: {
      en: "An independent open-source toolkit for OpenAI Codex. It adds workflows, lifecycle guardrails, verification and evals, so AI-assisted changes are easier to check. It's in public beta on Windows and isn't an official OpenAI project.",
      tr: "OpenAI Codex için bağımsız, açık kaynak bir araç seti. Yapay zekâ destekli değişiklikleri kontrol etmeyi kolaylaştıran iş akışları, guardrail'ler, doğrulama ve eval'ler ekliyor. Windows'ta public beta aşamasında, resmî bir OpenAI projesi değil.",
    },
    keywords: ["codex", "cek", "developer tools", "open source", "açık kaynak", "araç"],
    next: ["guard-limit", "benchmark", "hit-ai"],
    actions: [
      {
        type: "link",
        label: { en: "View on GitHub", tr: "GitHub'da incele" },
        target: CEK_REPO_URL,
      },
    ],
    status: "published",
  },
  {
    id: "guard-limit",
    category: "projects",
    question: {
      en: "Why does your guard allow git push --force?",
      tr: "Guard'ın git push --force komutuna neden izin veriyor?",
    },
    hook: {
      en: "Why does my guard allow git push --force?",
      tr: "Guard'ım git push --force'a neden izin veriyor?",
    },
    answer: {
      en: "Because it blocks only a short list of exact root-delete commands, such as rm -rf /. It's a narrow safety net, not a sandbox, and I say so openly. Risky pushes are a job for branch protection.",
      tr: "Çünkü yalnızca rm -rf / gibi birebir eşleşen birkaç kök silme komutunu engelliyor. Dar bir güvenlik ağı, sandbox değil ve bunu açıkça yazıyorum. Riskli push'ları branch protection engellemeli.",
    },
    keywords: ["guardrail", "force push", "security", "safety", "rm -rf", "güvenlik", "sınır"],
    next: ["benchmark", "testing", "cek"],
    status: "published",
  },
  {
    id: "benchmark",
    category: "projects",
    question: {
      en: "Which approach failed your benchmark?",
      tr: "Benchmark'ında hangi yaklaşım başarısız oldu?",
    },
    hook: {
      en: "One of my approaches scored 4/15. Why publish it?",
      tr: "Bir yaklaşımım 4/15 aldı. Neden yayımladım?",
    },
    answer: {
      en: "I compared three ways of giving context to a coding agent, 45 runs in total. Two passed 15 of 15. The one using isolated subagents passed 4 of 15, and I published that too. It covers five fixed tasks, so it isn't a general ranking.",
      tr: "Bir kodlama agent'ına bağlam vermenin üç yolunu toplam 45 çalıştırmada karşılaştırdım. İkisi 15'te 15 geçti. İzole subagent kullanan yaklaşım 15'te 4'te kaldı, bunu da yayımladım. Beş sabit görevi kapsıyor, genel bir sıralama değil.",
    },
    keywords: ["eval", "4/15", "subagents", "results", "karşılaştırma", "test sonucu"],
    next: ["guard-limit", "thesis", "testing"],
    actions: [
      {
        type: "link",
        label: { en: "Read benchmark doc", tr: "Benchmark raporunu oku" },
        target: `${CEK_REPO_URL}/blob/main/docs/benchmark.md`,
      },
    ],
    status: "published",
  },
  {
    id: "hit-ai",
    category: "projects",
    question: {
      en: "What is Hit.AI?",
      tr: "Hit.AI nedir?",
    },
    answer: {
      en: "An AI career assistant. Paste a job posting and it compares it with a candidate profile, then recommends Apply, Maybe or Skip with the matches and gaps. It avoids hiring predictions and fake scores.",
      tr: "Yapay zekâ destekli bir kariyer asistanı. İş ilanını yapıştırıyorsun, aday profiliyle karşılaştırıp eşleşmeler ve eksiklerle birlikte Apply, Maybe veya Skip öneriyor. İşe alınma tahmini ya da sahte puan vermiyor.",
    },
    keywords: ["hit ai", "career", "job posting", "prioritize", "kariyer", "iş ilanı"],
    next: ["ai-experience", "testing", "cek"],
    actions: [
      {
        type: "link",
        label: { en: "Read case study", tr: "Vaka analizini oku" },
        target: "/projects/hit-ai",
      },
    ],
    status: "published",
  },
  {
    id: "galaxy",
    category: "projects",
    question: {
      en: "What is Emir's Galaxy?",
      tr: "Emir'in Galaksisi nedir?",
    },
    answer: {
      en: "An experimental 3D portfolio built with React Three Fiber. It has procedural geometry, spatial navigation and a reduced-motion fallback.",
      tr: "React Three Fiber ile yaptığım deneysel bir 3D portfolyo. Prosedürel geometri, uzamsal gezinme ve azaltılmış hareket desteği var.",
    },
    keywords: ["3d", "webgl", "threejs", "r3f", "galaksi"],
    next: ["hit-ai", "stack", "best-project"],
    actions: [
      {
        type: "link",
        label: { en: "Read case study", tr: "Vaka analizini oku" },
        target: "/projects/emirs-galaxy",
      },
    ],
    status: "published",
  },
  {
    id: "campus-social",
    category: "projects",
    question: {
      en: "What is Campus Social?",
      tr: "Campus Social nedir?",
    },
    hook: {
      en: "The app I built and never released",
      tr: "Yapıp hiç yayınlamadığım uygulama",
    },
    answer: {
      en: "A mobile app prototype for university students, built with Flutter and Firebase. It covers posts, follows, comments, events, stories and chat. I haven't released it, and the repo is private.",
      tr: "Üniversite öğrencileri için Flutter ve Firebase ile yaptığım bir mobil uygulama prototipi. Gönderi, takip, yorum, etkinlik, hikâye ve sohbet bölümleri var. Henüz yayınlamadım, reposu da gizli.",
    },
    keywords: ["mobile", "flutter", "firebase", "prototype", "mobil uygulama", "prototip"],
    next: ["stack", "best-project", "hard-problem"],
    status: "published",
  },
  {
    id: "thesis",
    category: "projects",
    question: {
      en: "What is your thesis about?",
      tr: "Tezin ne hakkında?",
    },
    hook: {
      en: "Do AI routers need to read your question?",
      tr: "AI router'ların soruyu okuması gerekiyor mu?",
    },
    answer: {
      en: "It's called SARG, and I'm also writing it up as a research paper. It studies how LLM routers decide which model should answer a request, and whether looking at each question helps compared with using one fixed model per task type.",
      tr: "Adı SARG, aynı zamanda bir araştırma makalesi olarak yazıyorum. LLM router'larının bir isteği hangi modele göndereceğine nasıl karar verdiğini inceliyor. Her soruya ayrı bakmanın, görev türü başına tek model kullanmaya göre fayda sağlayıp sağlamadığını araştırıyor.",
    },
    keywords: ["sarg", "research", "paper", "llm routing", "router", "tez", "makale", "araştırma"],
    next: ["ai-experience", "learning", "cek"],
    status: "published",
  },

  // =========================================================
  // EXPERIENCE
  // =========================================================
  {
    id: "experience",
    category: "experience",
    question: {
      en: "What experience do you have?",
      tr: "Hangi deneyimlerin var?",
    },
    answer: {
      en: "I founded Nef Ajans, where I deliver web projects for clients. In 2026 I was also an engineering intern at SBA Mühendislik, an ICT intern at Ditravo, and completed FlyRank's AI internship program.",
      tr: "Müşterilere web projeleri geliştirdiğim Nef Ajans'ı kurdum. 2026'da SBA Mühendislik'te mühendislik, Ditravo'da bilişim stajı yaptım ve FlyRank'in yapay zekâ staj programını tamamladım.",
    },
    keywords: ["work history", "internships", "ditravo", "staj", "iş deneyimi", "tecrübe"],
    next: ["nef-ajans", "flyrank", "sba"],
    actions: [
      {
        type: "scroll",
        label: { en: "Go to Experience", tr: "Deneyim bölümüne git" },
        target: "#experience",
      },
    ],
    status: "published",
  },
  {
    id: "nef-ajans",
    category: "experience",
    question: {
      en: "What is Nef Ajans?",
      tr: "Nef Ajans nedir?",
    },
    hook: {
      en: "I started a company while still a student",
      tr: "Öğrenciyken şirket kurdum",
    },
    answer: {
      en: "My own web studio, founded in January 2026. I handle requirements, development, technical SEO, deployment and client communication. One example is the Ada Tarım website.",
      tr: "Ocak 2026'da kurduğum web ajansım. İhtiyaç analizi, geliştirme, teknik SEO, yayına alma ve müşteri iletişimini ben yürütüyorum. Örneklerden biri Ada Tarım'ın web sitesi.",
    },
    keywords: ["founder", "agency", "freelance", "client", "ada tarım", "kurucu", "ajans", "müşteri"],
    next: ["experience", "strengths", "contact"],
    status: "published",
  },
  {
    id: "sba",
    category: "experience",
    question: {
      en: "What did you do at SBA Mühendislik?",
      tr: "SBA Mühendislik'te ne yaptın?",
    },
    hook: {
      en: "What did industrial machines teach me?",
      tr: "Endüstriyel makinelerde ne yaptım?",
    },
    answer: {
      en: "I worked on PLC programming and industrial automation in Antalya, including hardware/software communication and field troubleshooting.",
      tr: "Antalya'da PLC programlama ve endüstriyel otomasyon üzerinde çalıştım. Donanım/yazılım haberleşmesi ve sahada arıza tespiti de buna dahildi.",
    },
    keywords: ["plc", "automation", "industrial", "hardware", "antalya", "otomasyon", "donanım"],
    next: ["experience", "stack", "nef-ajans"],
    status: "published",
  },
  {
    id: "flyrank",
    category: "experience",
    question: {
      en: "What did you do at FlyRank?",
      tr: "FlyRank'te ne yaptın?",
    },
    answer: {
      en: "I completed two tracks of FlyRank's AI internship program in July and August 2026: Front-end AI Engineering and AI Fluency. Both certificates are on this site and can be verified with FlyRank.",
      tr: "Temmuz–Ağustos 2026'da FlyRank'in yapay zekâ staj programında iki alanı tamamladım: Front-end AI Engineering ve AI Fluency. İki sertifika da bu sitede ve FlyRank üzerinden doğrulanabiliyor.",
    },
    keywords: ["certificate", "internship", "ai fluency", "sertifika", "flyrank"],
    next: ["hit-ai", "ai-experience", "experience"],
    actions: [
      {
        type: "link",
        label: { en: "Front-end AI Cert (PDF)", tr: "Front-end AI Sertifikası" },
        target: "/certificates/flyrank-front-end-ai-engineering.pdf",
      },
      {
        type: "link",
        label: { en: "AI Fluency Cert (PDF)", tr: "AI Fluency Sertifikası" },
        target: "/certificates/flyrank-ai-fluency.pdf",
      },
    ],
    status: "published",
  },

  // =========================================================
  // HIRING
  // =========================================================
  {
    id: "why-talk",
    category: "hiring",
    question: {
      en: "Why should we talk?",
      tr: "Neden konuşmalıyız?",
    },
    hook: {
      en: "Give me one reason to write to you",
      tr: "Sana yazmam için bir neden söyle",
    },
    answer: {
      en: "Because I show my work, including what didn't pass. If your team needs someone who builds LLM features and also checks whether they really work, a short conversation will tell you more than a CV.",
      tr: "Çünkü yaptığım işi, geçemeyen kısımlarıyla birlikte gösteriyorum. Ekibinin LLM özellikleri geliştiren ve gerçekten çalışıp çalışmadığını da kontrol eden birine ihtiyacı varsa, kısa bir sohbet CV'den daha fazlasını anlatır.",
    },
    keywords: ["hire", "pitch", "value", "recruiter", "işe alım", "neden sen"],
    next: ["benchmark", "experience", "availability"],
    actions: [
      {
        type: "compose",
        label: { en: "Tell me about a role", tr: "Bana rolden bahset" },
        intent: "role",
      },
    ],
    status: "published",
  },
  {
    id: "summary",
    category: "hiring",
    question: {
      en: "Give me the 60-second summary",
      tr: "60 saniyelik özetini ver",
    },
    answer: {
      en: "Final-year Computer Engineering student in Türkiye, graduating in June 2027. I build LLM applications and developer tools with TypeScript, Next.js and Python. Start with Codex Engineering Kit and Hit.AI. I'm open to 2027 internships, junior engineering roles and international teams.",
      tr: "Türkiye'de son sınıf Bilgisayar Mühendisliği öğrencisiyim, Haziran 2027'de mezun oluyorum. TypeScript, Next.js ve Python ile LLM uygulamaları ve geliştirici araçları yapıyorum. Codex Engineering Kit ve Hit.AI ile başlayabilirsin. 2027 stajlarına, junior mühendislik rollerine ve uluslararası ekiplere açığım.",
    },
    keywords: ["tldr", "quick", "overview", "brief", "özet", "kısa"],
    next: ["why-talk", "benchmark", "best-project"],
    actions: [
      {
        type: "link",
        label: { en: "Recruiter overview", tr: "İşe alım özeti" },
        target: "/recruiter",
      },
    ],
    status: "published",
  },
  {
    id: "looking-for",
    category: "hiring",
    question: {
      en: "What are you looking for?",
      tr: "Ne tür bir iş arıyorsun?",
    },
    answer: {
      en: "Software engineering or AI engineering internships in 2027 and junior or new-grad roles after graduation. I'm open to international teams.",
      tr: "2027 için yazılım veya yapay zekâ mühendisliği stajı, mezuniyetten sonra da junior ya da new-grad roller arıyorum. Uluslararası ekiplere açığım.",
    },
    keywords: ["roles", "positions", "internship", "new grad", "junior", "pozisyon", "staj", "iş"],
    next: ["availability", "why-talk", "experience"],
    status: "published",
  },
  {
    id: "availability",
    category: "hiring",
    question: {
      en: "When can you start?",
      tr: "Ne zaman başlayabilirsin?",
    },
    answer: {
      en: "For remote work, I can start now with about 25–30 hours a week. After I graduate in June 2027, I'm available full-time.",
      tr: "Uzaktan çalışma için şimdiden başlayabilirim, haftada yaklaşık 25–30 saat ayırabilirim. Haziran 2027'de mezun olduktan sonra tam zamanlı çalışabilirim.",
    },
    keywords: ["start date", "hours", "part-time", "full-time", "başlangıç", "saat", "müsaitlik"],
    next: ["work-details", "contact", "cv"],
    status: "published",
  },
  {
    id: "work-details",
    category: "hiring",
    question: {
      en: "What about work authorization?",
      tr: "Çalışma izni durumun nedir?",
    },
    answer: {
      en: "I share work authorization and location details directly with hiring teams. Send me the role and I'll reply with the specifics.",
      tr: "Çalışma izni ve konumla ilgili ayrıntıları doğrudan işe alım ekipleriyle paylaşıyorum. Pozisyonu yaz, ayrıntıları ileteyim.",
    },
    keywords: ["authorization", "permit", "relocation", "location details", "çalışma izni", "taşınma"],
    next: ["contact", "availability", "cv"],
    actions: [
      {
        type: "compose",
        label: { en: "Send role details", tr: "Rol ayrıntılarını yaz" },
        intent: "role",
      },
    ],
    status: "published",
  },
  {
    id: "cv",
    category: "hiring",
    question: {
      en: "Can I see your CV?",
      tr: "CV'ni görebilir miyim?",
    },
    answer: {
      en: "Of course. You can download it as a PDF.",
      tr: "Tabii, PDF olarak indirebilirsin.",
    },
    keywords: ["resume", "pdf", "download", "özgeçmiş", "indir"],
    next: ["contact", "looking-for", "experience"],
    actions: [
      {
        type: "download",
        label: { en: "Download CV (PDF)", tr: "CV'yi indir (PDF)" },
        target: profile.socials.cv,
      },
    ],
    status: "published",
  },
  {
    id: "contact",
    category: "hiring",
    question: {
      en: "How can I reach you?",
      tr: "Sana nasıl ulaşabilirim?",
    },
    answer: {
      en: "Write to me right here. It goes straight to my inbox. You can also schedule a call.",
      tr: "Bana buradan yazabilirsin, mesajın doğrudan e-postama gelir. İstersen görüşme de planlayabilirsin.",
    },
    keywords: ["email", "message", "call", "calendar", "iletişim", "mail", "görüşme"],
    next: ["cv", "looking-for", "summary"],
    actions: [
      {
        type: "compose",
        label: { en: "Write to Emir", tr: "Emir'e yaz" },
        intent: "hello",
      },
      {
        type: "link",
        label: { en: "Schedule a call", tr: "Görüşme planla" },
        target: profile.socials.calendar,
      },
    ],
    status: "published",
  },
];

export const ENTRY_BY_ID: Readonly<Record<string, Entry>> = Object.fromEntries(
  ASK_EMIR_ENTRIES.map((e) => [e.id, e])
);

export const ASK_EMIR_OPENING = {
  greeting: {
    en: "Hi, I'm Emir. I wrote these answers myself. What brings you here?",
    tr: "Merhaba, ben Emir. Bu cevapları kendim yazdım. Seni buraya ne getirdi?",
  },
  choices: {
    hiring: { en: "I'm hiring", tr: "İşe alım yapıyorum" },
    engineer: { en: "I'm an engineer", tr: "Mühendisim" },
    project: { en: "I have a project", tr: "Bir projem var" },
    curious: { en: "Just curious", tr: "Sadece merak ettim" },
    summary: { en: "60-second summary", tr: "60 saniyelik özet" },
  },
} as const;
