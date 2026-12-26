import { SITE_URL } from "../config/site";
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
  /** Written in the visitor's voice: it is shown as their chat bubble. */
  question: Localized;
  /** Written in Emir's voice. */
  answer: Localized;
  keywords?: string[];
  next: string[];
  actions?: Action[];
  /** May be suggested from any category as the third follow-up. */
  featured?: boolean;
  status: "published" | "draft";
};

export const CATEGORY_LABELS: Record<EntryCategory, Localized> = {
  about: { en: "About me", tr: "Hakkımda" },
  projects: { en: "Projects", tr: "Projeler" },
  skills: { en: "Skills", tr: "Yetenekler" },
  experience: { en: "Experience", tr: "Deneyim" },
  hiring: { en: "Working together", tr: "Birlikte çalışmak" },
};

export const CATEGORY_ORDER: readonly EntryCategory[] = [
  "about",
  "projects",
  "skills",
  "experience",
  "hiring",
];

const CEK_REPO_URL = `${profile.socials.github}/codex-engineering-kit`;

export const ASK_EMIR_ENTRIES: readonly Entry[] = [
  {
    id: "who",
    category: "about",
    question: { en: "Who are you?", tr: "Kimsin?" },
    answer: {
      en: "I'm Muhammed Emir, a final-year Computer Engineering student in Türkiye. I build websites, apps and AI products, and I run my own small web studio, Nef Ajans.",
      tr: "Ben Muhammed Emir, son sınıf Bilgisayar Mühendisliği öğrencisiyim. Web siteleri, uygulamalar ve yapay zekâ ürünleri geliştiriyorum. Bir yandan da kendi web ajansım Nef Ajans'ı yürütüyorum.",
    },
    keywords: ["bio", "intro", "yourself", "tanıt", "tanış", "kimsin", "emir", "hakkında"],
    next: ["why-ai", "studies", "best-project"],
    status: "published",
  },
  {
    id: "why-ai",
    category: "about",
    question: { en: "Why software and AI?", tr: "Neden yazılım ve yapay zekâ?" },
    answer: {
      en: "The way AI learns reminds me of a child: it kept improving, and today it can teach us languages, software or maths. We get to know people by spending time with them, and I think AI is similar. I love learning, so this field excites me every day.",
      tr: "Yapay zekânın gelişimi bana bir çocuğun öğrenmesini hatırlatıyor. Gelişe gelişe bugün bize dil, yazılım ve matematik öğretebilecek seviyeye geldi. İnsanları vakit geçirdikçe tanırız, bence yapay zekâ da öyle. Öğrenmeyi çok sevdiğim için bu alan beni her gün heyecanlandırıyor.",
    },
    keywords: ["motivation", "why", "passion", "neden", "motivasyon", "tutku", "yapay zeka"],
    next: ["proud", "ai-experience", "thesis"],
    featured: true,
    status: "published",
  },
  {
    id: "proud",
    category: "about",
    question: { en: "What are you most proud of?", tr: "En çok neyle gurur duyuyorsun?" },
    answer: {
      en: "Being able to design my own websites and apps, then market and sell them myself. The bigger goal behind it is to help people, make their path easier and add some hope to tomorrow.",
      tr: "Kendi sitelerimi ve uygulamalarımı tasarlayıp pazarlayabilmek ve satabilmekle. Bunun arkasındaki asıl hedefim ise insanlara yardımcı olmak, yollarını kolaylaştırmak ve yarına biraz umut katmak.",
    },
    keywords: ["achievement", "goal", "dream", "gurur", "başarı", "hedef", "hayal"],
    next: ["nef-ajans", "best-project", "hobbies"],
    featured: true,
    status: "published",
  },
  {
    id: "studies",
    category: "about",
    question: { en: "Where do you study?", tr: "Nerede okuyorsun?" },
    answer: {
      en: "Computer Engineering at Kütahya Dumlupınar University. I'm in my fourth year and expect to graduate in June 2027.",
      tr: "Kütahya Dumlupınar Üniversitesi'nde Bilgisayar Mühendisliği okuyorum. Dördüncü sınıftayım, Haziran 2027'de mezun olmayı bekliyorum.",
    },
    keywords: ["school", "university", "degree", "graduation", "education", "okul", "üniversite", "bölüm", "sınıf", "eğitim", "mezun", "dpü"],
    next: ["thesis", "learning", "age"],
    status: "published",
  },
  {
    id: "age",
    category: "about",
    question: { en: "How old are you?", tr: "Kaç yaşındasın?" },
    answer: {
      en: "I was born in August 2004.",
      tr: "Ağustos 2004 doğumluyum.",
    },
    keywords: ["born", "birth", "birthday", "yaş", "doğum"],
    next: ["location", "studies", "hobbies"],
    status: "published",
  },
  {
    id: "location",
    category: "about",
    question: { en: "Where do you live?", tr: "Nerede yaşıyorsun?" },
    answer: {
      en: "In Kütahya, Türkiye. I can work remotely, and I'm open to international teams.",
      tr: "Kütahya'da yaşıyorum. Uzaktan çalışabilirim, uluslararası ekiplere de açığım.",
    },
    keywords: ["city", "country", "based", "remote", "şehir", "konum", "nereli", "uzaktan", "yurt dışı"],
    next: ["looking-for", "availability", "studies"],
    status: "published",
  },
  {
    id: "community",
    category: "about",
    question: { en: "Were you active in student clubs?", tr: "Öğrenci topluluklarında yer aldın mı?" },
    answer: {
      en: "Yes. I handled media at AIESEC, was an assistant leader in the English and Erasmus clubs, and helped organize events in another student community.",
      tr: "Evet. AIESEC'te medyadan sorumluydum, İngilizce ve Erasmus kulüplerinde lider yardımcılığı yaptım, bir başka toplulukta da etkinlik organizasyonunda görev aldım.",
    },
    keywords: ["clubs", "aiesec", "erasmus", "leadership", "volunteer", "topluluk", "kulüp", "liderlik", "etkinlik"],
    next: ["hobbies", "proud", "experience"],
    status: "published",
  },
  {
    id: "hobbies",
    category: "about",
    question: { en: "What do you enjoy outside work?", tr: "İş dışında neler yapmayı seversin?" },
    answer: {
      en: "Researching new topics, traveling and trying things for the first time. I also like leading people, sharing ideas and helping someone think through a decision.",
      tr: "Yeni konuları araştırmayı, gezmeyi ve ilk kez bir şey denemeyi severim. İnsanlara önderlik etmek, fikir paylaşmak ve birinin karar vermesine yardımcı olmak da hoşuma gider.",
    },
    keywords: ["interests", "free time", "travel", "hobi", "ilgi alanı", "boş zaman", "seyahat", "gezi"],
    next: ["community", "why-ai", "proud"],
    status: "published",
  },
  {
    id: "languages",
    category: "about",
    question: { en: "Which languages do you speak?", tr: "Hangi dilleri konuşuyorsun?" },
    answer: {
      en: "Turkish is my native language. I read and write technical English, and I'm working on my speaking. I also know basic German.",
      tr: "Ana dilim Türkçe. Teknik İngilizce okuyup yazabiliyorum, konuşmamı da geliştiriyorum. Temel düzeyde Almanca biliyorum.",
    },
    keywords: ["english", "turkish", "german", "spoken", "ingilizce", "türkçe", "almanca", "dil", "yabancı dil"],
    next: ["learning", "looking-for", "studies"],
    status: "published",
  },
  {
    id: "strengths",
    category: "skills",
    question: { en: "What are you good at?", tr: "Hangi konularda iyisin?" },
    answer: {
      en: "Three things: building web apps from start to finish, adding AI to products in a way that's actually useful, and testing my work before I call it done.",
      tr: "Üç konuda: bir web uygulamasını baştan sona geliştirmek, yapay zekâyı ürüne gerçekten işe yarayacak şekilde eklemek ve bitti demeden önce işimi test etmek.",
    },
    keywords: ["skills", "specialty", "expertise", "yetenek", "uzmanlık", "güçlü", "iyi"],
    next: ["stack", "best-project", "testing"],
    featured: true,
    status: "published",
  },
  {
    id: "stack",
    category: "skills",
    question: { en: "Which technologies do you use?", tr: "Hangi teknolojileri kullanıyorsun?" },
    answer: {
      en: "Mostly TypeScript, Next.js, React, Node.js and Python. I've also built projects with Flutter, Firebase, C#, .NET, SQL Server, C++ and Arduino.",
      tr: "En çok TypeScript, Next.js, React, Node.js ve Python kullanıyorum. Flutter, Firebase, C#, .NET, SQL Server, C++ ve Arduino ile de projeler yaptım.",
    },
    keywords: ["tech stack", "programming", "framework", "typescript", "python", "react", "nextjs", "flutter", "teknoloji", "yazılım dili", "programlama"],
    next: ["hard-problem", "best-project", "testing"],
    status: "published",
  },
  {
    id: "ai-experience",
    category: "skills",
    question: { en: "What have you built with AI?", tr: "Yapay zekâ ile neler yaptın?" },
    answer: {
      en: "I built Hit.AI, a career assistant that compares job postings with a candidate's profile. I also work on Codex Engineering Kit, which adds checks to AI-assisted coding, and I research how AI models are chosen in my thesis.",
      tr: "İş ilanlarını adayın profiliyle karşılaştıran Hit.AI'ı geliştirdim. Codex Engineering Kit ile yapay zekâ destekli kodlamaya kontroller ekliyorum. Tezimde de bir soru için doğru yapay zekâ modelinin nasıl seçileceğini araştırıyorum.",
    },
    keywords: ["llm", "agent", "gpt", "machine learning", "yapay zeka", "ai deneyimi"],
    next: ["hit-ai", "cek", "thesis", "certificates"],
    featured: true,
    status: "published",
  },
  {
    id: "testing",
    category: "skills",
    question: { en: "How do you make sure your work is reliable?", tr: "Yaptığın işin sağlam olduğundan nasıl emin oluyorsun?" },
    answer: {
      en: "I write automated tests and check the result myself in the browser. I also share what doesn't work: in Codex Engineering Kit, I published the results of an approach that failed most of its runs.",
      tr: "Otomatik testler yazıyorum, sonucu bir de tarayıcıda kendim kontrol ediyorum. Çalışmayanı da saklamıyorum: Codex Engineering Kit'te denemelerin çoğunda başarısız olan bir yaklaşımın sonuçlarını da yayımladım.",
    },
    keywords: ["qa", "quality", "test", "vitest", "playwright", "ci", "reliable", "kalite", "güvenilir", "doğrulama"],
    next: ["hard-problem", "cek", "strengths"],
    status: "published",
  },
  {
    id: "hard-problem",
    category: "skills",
    question: { en: "What's the hardest problem you've solved?", tr: "Çözdüğün en zor sorun neydi?" },
    answer: {
      en: "I built an online book reader for a math teacher. Large books froze, and scrolling broke while writing with a pen tablet. I started caching the book in advance and redrawing only the last two pages in use. It took a long time, but I learned a lot.",
      tr: "Bir matematik öğretmeni için çevrim içi kitap okuyucu yapmıştım. Büyük kitaplar donuyor, tablet kalemle yazarken sayfa düzgün kaymıyordu. Kitabı önceden belleğe alıp her şey yerine yalnızca son kullanılan iki sayfayı yeniden çizdirdim. Uzun sürdü ama çok şey öğretti.",
    },
    keywords: ["bug", "challenge", "difficult", "performance", "pdf", "zor", "hata", "problem", "optimizasyon"],
    next: ["stack", "testing", "best-project"],
    featured: true,
    status: "published",
  },
  {
    id: "learning",
    category: "skills",
    question: { en: "What are you learning right now?", tr: "Şu an ne öğreniyorsun?" },
    answer: {
      en: "Through my thesis, how to evaluate AI models fairly and choose the right one for a task. I'm also improving my spoken English.",
      tr: "Tezim sayesinde yapay zekâ modellerini adil biçimde değerlendirmeyi ve bir iş için doğru modeli seçmeyi öğreniyorum. Bir yandan da İngilizce konuşmamı geliştiriyorum.",
    },
    keywords: ["studying", "current", "öğrenme", "gelişim", "şu an"],
    next: ["thesis", "languages", "why-ai"],
    status: "published",
  },
  {
    id: "best-project",
    category: "projects",
    question: { en: "Which project should I look at first?", tr: "Önce hangi projene bakmalıyım?" },
    answer: {
      en: "If you'd like to try something right away, start with Hit.AI. If you're a developer, Codex Engineering Kit will probably interest you more.",
      tr: "Hemen deneyebileceğin bir şey istiyorsan Hit.AI ile başla. Yazılımcıysan Codex Engineering Kit daha çok ilgini çekebilir.",
    },
    keywords: ["featured", "portfolio", "recommend", "proje", "öneri", "en iyi"],
    next: ["hit-ai", "cek", "galaxy"],
    status: "published",
  },
  {
    id: "hit-ai",
    category: "projects",
    question: { en: "What is Hit.AI?", tr: "Hit.AI nedir?" },
    answer: {
      en: "A career assistant I built. You paste a job posting, it compares it with a candidate's profile and suggests Apply, Maybe or Skip, along with the matches and gaps. It doesn't pretend to predict who gets hired.",
      tr: "Geliştirdiğim bir kariyer asistanı. İş ilanını yapıştırıyorsun, adayın profiliyle karşılaştırıp eşleşen ve eksik noktalarla birlikte Başvur, Belki veya Geç önerisi veriyor. İşe alınıp alınmayacağını tahmin ettiğini iddia etmiyor.",
    },
    keywords: ["career", "job posting", "assistant", "kariyer", "iş ilanı", "asistan"],
    next: ["ai-experience", "cek", "hard-problem"],
    actions: [{ type: "link", label: { en: "Read the case study", tr: "Proje detayını oku" }, target: "/projects/hit-ai" }],
    status: "published",
  },
  {
    id: "cek",
    category: "projects",
    question: { en: "What is Codex Engineering Kit?", tr: "Codex Engineering Kit nedir?" },
    answer: {
      en: "An open-source toolkit for people who write code with OpenAI Codex. It adds planning, testing and safety checks so mistakes are easier to catch. It's in beta on Windows and isn't an official OpenAI product.",
      tr: "OpenAI Codex ile kod yazanlar için açık kaynak bir araç seti. Planlama, test ve güvenlik kontrolleri ekleyerek hataları yakalamayı kolaylaştırıyor. Windows'ta beta aşamasında ve OpenAI'ın resmî bir ürünü değil.",
    },
    keywords: ["codex", "developer tools", "open source", "github", "açık kaynak", "araç"],
    next: ["testing", "thesis", "hit-ai"],
    actions: [{ type: "link", label: { en: "Case study", tr: "Proje sayfası" }, target: "/projects/codex-engineering-kit" }, { type: "link", label: { en: "View on GitHub", tr: "GitHub'da incele" }, target: CEK_REPO_URL }],
    status: "published",
  },
  {
    id: "thesis",
    category: "projects",
    question: { en: "What is your thesis about?", tr: "Tezin ne hakkında?" },
    answer: {
      en: "It's called SARG, and I'm also writing it up as a research paper. When you send a question to an AI system, which model should answer it? I study whether looking at each question helps, compared with using one fixed model for each type of task.",
      tr: "Adı SARG, aynı zamanda araştırma makalesi olarak yazıyorum. Bir yapay zekâ sistemine soru sorduğunda cevabı hangi model vermeli? Her soruya ayrı ayrı bakmanın, her iş türü için tek bir model kullanmaktan daha iyi olup olmadığını araştırıyorum.",
    },
    keywords: ["sarg", "research", "paper", "router", "routing", "tez", "makale", "araştırma"],
    next: ["ai-experience", "learning", "cek"],
    featured: true,
    status: "published",
  },
  {
    id: "galaxy",
    category: "projects",
    question: { en: "What is Emir's Galaxy?", tr: "Emir'in Galaksisi nedir?" },
    answer: {
      en: "An experimental 3D version of my portfolio. Instead of scrolling a page, you explore my work in a small space scene in your browser.",
      tr: "Portfolyomun deneysel 3D sürümü. Sayfa kaydırmak yerine, işlerimi tarayıcıda küçük bir uzay sahnesinde gezerek görüyorsun.",
    },
    keywords: ["3d", "webgl", "threejs", "space", "galaksi", "uzay"],
    next: ["stack", "hit-ai", "campus-social"],
    actions: [{ type: "link", label: { en: "Read the case study", tr: "Proje detayını oku" }, target: "/projects/emirs-galaxy" }],
    status: "published",
  },
  {
    id: "campus-social",
    category: "projects",
    question: { en: "Have you built a mobile app?", tr: "Mobil uygulama yaptın mı?" },
    answer: {
      en: "Yes, Campus Social: a prototype for university students, built with Flutter and Firebase. It has posts, comments, events, stories and chat. I haven't released it yet.",
      tr: "Evet, Campus Social: üniversite öğrencileri için Flutter ve Firebase ile yaptığım bir prototip. Gönderi, yorum, etkinlik, hikâye ve sohbet bölümleri var. Henüz yayınlamadım.",
    },
    keywords: ["mobile", "android", "ios", "flutter", "firebase", "campus social", "mobil", "kampüs"],
    next: ["stack", "best-project", "hard-problem"],
    status: "published",
  },
  {
    id: "experience",
    category: "experience",
    question: { en: "What experience do you have?", tr: "Hangi deneyimlerin var?" },
    answer: {
      en: "I run Nef Ajans, where I build websites for clients. In 2026 I also interned at SBA Mühendislik and Ditravo, and completed FlyRank's AI internship program.",
      tr: "Nef Ajans'ta müşteriler için web siteleri yapıyorum. 2026'da SBA Mühendislik ve Ditravo'da staj yaptım, FlyRank'in yapay zekâ staj programını da tamamladım.",
    },
    keywords: ["work history", "internship", "job", "ditravo", "staj", "iş deneyimi", "tecrübe"],
    next: ["nef-ajans", "flyrank", "sba"],
    actions: [{ type: "scroll", label: { en: "Go to Experience", tr: "Deneyim bölümüne git" }, target: "#experience" }],
    status: "published",
  },
  {
    id: "nef-ajans",
    category: "experience",
    question: { en: "What is Nef Ajans?", tr: "Nef Ajans nedir?" },
    answer: {
      en: "The web studio I founded in January 2026, while still a student. I talk to the client, plan, build, launch and take care of the technical SEO. Ada Tarım's website is one example.",
      tr: "Ocak 2026'da, henüz öğrenciyken kurduğum web ajansı. Müşteriyle görüşmeyi, planlamayı, geliştirmeyi, yayına almayı ve teknik SEO'yu ben yürütüyorum. Ada Tarım'ın web sitesi örneklerden biri.",
    },
    keywords: ["founder", "agency", "studio", "freelance", "client", "ada tarım", "kurucu", "ajans", "müşteri", "seo"],
    next: ["project-process", "proud", "strengths"],
    featured: true,
    status: "published",
  },
  {
    id: "sba",
    category: "experience",
    question: { en: "What did you do at SBA Mühendislik?", tr: "SBA Mühendislik'te ne yaptın?" },
    answer: {
      en: "I worked with PLCs, the small computers that control industrial machines, in Antalya. I helped connect software to hardware and find faults on site.",
      tr: "Antalya'da, endüstriyel makineleri yöneten küçük bilgisayarlar olan PLC'lerle çalıştım. Yazılımla donanımın haberleşmesinde ve sahada arıza bulmada görev aldım.",
    },
    keywords: ["plc", "automation", "industrial", "hardware", "antalya", "otomasyon", "donanım", "makine"],
    next: ["experience", "stack", "flyrank"],
    status: "published",
  },
  {
    id: "flyrank",
    category: "experience",
    question: { en: "What did you do at FlyRank?", tr: "FlyRank'te ne yaptın?" },
    answer: {
      en: "In July and August 2026, I completed two tracks of its AI internship program: Front-end AI Engineering and AI Fluency. You can open both certificates here.",
      tr: "Temmuz ve Ağustos 2026'da yapay zekâ staj programının iki bölümünü tamamladım: Front-end AI Engineering ve AI Fluency. İki sertifikayı da buradan açabilirsin.",
    },
    keywords: ["certificate", "internship", "ai fluency", "sertifika", "staj"],
    next: ["ai-experience", "hit-ai", "experience"],
    actions: [{ type: "link", label: { en: "Front-end AI certificate", tr: "Front-end AI sertifikası" }, target: "/certificates/flyrank-front-end-ai-engineering.pdf" }, { type: "link", label: { en: "AI Fluency certificate", tr: "AI Fluency sertifikası" }, target: "/certificates/flyrank-ai-fluency.pdf" }],
    status: "published",
  },
  {
    id: "certificates",
    category: "experience",
    question: { en: "Which certificates do you have?", tr: "Hangi sertifikaların var?" },
    answer: {
      en: "The newest is AMD ROCm Certified Associate, which covers programming AMD graphics cards for AI work. I also have the Google Cybersecurity Certificate and two FlyRank certificates, in Front-end AI Engineering and AI Fluency.",
      tr: "En yenisi AMD ROCm Certified Associate. AMD ekran kartlarını yapay zekâ işleri için programlamayı kapsıyor. Google Cybersecurity sertifikam ve FlyRank'ten Front-end AI Engineering ile AI Fluency sertifikalarım da var.",
    },
    keywords: ["amd", "rocm", "hip", "gpu", "google", "cybersecurity", "certification", "training", "sertifika", "eğitim", "ekran kartı", "siber güvenlik"],
    next: ["flyrank", "learning", "ai-experience"],
    status: "published",
  },
  {
    id: "summary",
    category: "hiring",
    question: { en: "Can you sum yourself up in a minute?", tr: "Kendini bir dakikada özetler misin?" },
    answer: {
      en: "I'm a final-year Computer Engineering student, graduating in June 2027. I build web apps and AI products, mostly with TypeScript, Next.js and Python. I run Nef Ajans and completed internships in 2026. I'm looking for a 2027 internship or a junior role, and I can already work remotely.",
      tr: "Son sınıf Bilgisayar Mühendisliği öğrencisiyim, Haziran 2027'de mezun oluyorum. Çoğunlukla TypeScript, Next.js ve Python ile web uygulamaları ve yapay zekâ ürünleri geliştiriyorum. Nef Ajans'ı yürütüyorum, 2026'da stajlar yaptım. 2027 için staj veya junior bir rol arıyorum, uzaktan şimdiden çalışabilirim.",
    },
    keywords: ["tldr", "quick", "overview", "brief", "özet", "kısaca"],
    next: ["best-project", "why-me", "experience"],
    actions: [{ type: "link", label: { en: "Open recruiter page", tr: "İşe alım sayfasını aç" }, target: "/recruiter" }],
    status: "published",
  },
  {
    id: "why-me",
    category: "hiring",
    question: { en: "Why should we work with you?", tr: "Neden seninle çalışmalıyız?" },
    answer: {
      en: "I take an idea from the first conversation to launch, learn quickly and say openly when something doesn't work. And I genuinely enjoy this job.",
      tr: "Bir fikri ilk görüşmeden yayına kadar götürebiliyorum, hızlı öğreniyorum ve bir şey çalışmadığında bunu açıkça söylüyorum. Üstelik bu işi gerçekten severek yapıyorum.",
    },
    keywords: ["hire", "value", "difference", "recruiter", "neden sen", "fark", "işe alım"],
    next: ["strengths", "experience", "availability"],
    actions: [{ type: "compose", label: { en: "Tell me about the role", tr: "Bana rolden bahset" }, intent: "role" }],
    status: "published",
  },
  {
    id: "looking-for",
    category: "hiring",
    question: { en: "What kind of job are you looking for?", tr: "Nasıl bir iş arıyorsun?" },
    answer: {
      en: "A software or AI engineering internship in 2027, then a junior role after I graduate. I'd love to work in a strong engineering team.",
      tr: "2027 için yazılım veya yapay zekâ mühendisliği stajı, mezun olduktan sonra da junior bir rol. Güçlü bir mühendislik ekibinde çalışmayı çok isterim.",
    },
    keywords: ["role", "position", "internship", "new grad", "junior", "pozisyon", "staj", "iş"],
    next: ["availability", "why-me", "work-details"],
    status: "published",
  },
  {
    id: "availability",
    category: "hiring",
    question: { en: "When can you start?", tr: "Ne zaman başlayabilirsin?" },
    answer: {
      en: "Remotely, I can start now with around 25 to 30 hours a week. After I graduate in June 2027, I can work full-time.",
      tr: "Uzaktan çalışma için şimdiden başlayabilirim, haftada yaklaşık 25-30 saat ayırabilirim. Haziran 2027'de mezun olduktan sonra tam zamanlı çalışabilirim.",
    },
    keywords: ["start date", "available", "availability", "hours", "part-time", "full-time", "başlangıç", "saat", "müsait", "zaman"],
    next: ["work-details", "cv", "contact"],
    status: "published",
  },
  {
    id: "work-details",
    category: "hiring",
    question: { en: "What about work authorization?", tr: "Çalışma izni durumun nedir?" },
    answer: {
      en: "That depends on the role and the location, so I prefer to discuss it directly. Tell me about the position and I'll send you the details.",
      tr: "Bu, role ve konuma göre değiştiği için doğrudan konuşmayı tercih ediyorum. Pozisyondan bahsedersen ayrıntıları sana yazarım.",
    },
    keywords: ["authorization", "permit", "relocation", "visa", "çalışma izni", "vize", "taşınma"],
    next: ["availability", "cv", "contact"],
    actions: [{ type: "compose", label: { en: "Tell me about the role", tr: "Bana rolden bahset" }, intent: "role" }],
    status: "published",
  },
  {
    id: "project-process",
    category: "hiring",
    question: { en: "I have a project. How would we work?", tr: "Bir projem var, nasıl ilerleriz?" },
    answer: {
      en: "First we talk about what you need. Then I define the scope, build it and launch it, and keep you informed along the way. A few sentences about your idea are enough to start.",
      tr: "Önce neye ihtiyacın olduğunu konuşuruz. Sonra kapsamı netleştirir, geliştirir ve yayına alırım, süreç boyunca da seni bilgilendiririm. Başlamak için fikrini birkaç cümleyle anlatman yeterli.",
    },
    keywords: ["client", "website", "build", "process", "freelance", "web sitesi", "yaptırmak", "süreç", "müşteri", "proje"],
    next: ["nef-ajans", "strengths", "best-project"],
    actions: [{ type: "compose", label: { en: "Tell me about your project", tr: "Projeni anlat" }, intent: "project" }],
    status: "published",
  },
  {
    id: "cv",
    category: "hiring",
    question: { en: "Can I see your CV?", tr: "CV'ni görebilir miyim?" },
    answer: {
      en: "Of course, you can download it as a PDF.",
      tr: "Tabii, PDF olarak indirebilirsin.",
    },
    keywords: ["resume", "pdf", "download", "özgeçmiş", "indir"],
    next: ["looking-for", "contact", "experience"],
    actions: [{ type: "download", label: { en: "Download CV", tr: "CV'yi indir" }, target: profile.socials.cv }],
    status: "published",
  },
  {
    id: "contact",
    category: "hiring",
    question: { en: "How can I reach you?", tr: "Sana nasıl ulaşabilirim?" },
    answer: {
      en: "You can write to me right here and it goes to my inbox. If you'd rather talk, pick a time in my calendar.",
      tr: "Buradan yazabilirsin, mesajın doğrudan e-postama gelir. Konuşmayı tercih edersen takvimimden bir saat seçebilirsin.",
    },
    keywords: ["email", "message", "call", "calendar", "iletişim", "mail", "görüşme", "ulaş"],
    next: ["cv", "looking-for", "summary"],
    actions: [{ type: "compose", label: { en: "Write to me", tr: "Bana yaz" }, intent: "hello" }, { type: "link", label: { en: "Schedule a call", tr: "Görüşme planla" }, target: profile.socials.calendar }],
    status: "published",
  },
];

export const ENTRY_BY_ID: Readonly<Record<string, Entry>> = Object.fromEntries(
  ASK_EMIR_ENTRIES.map((e) => [e.id, e])
);

export const ASK_EMIR_GREETING: Localized = {
  en: "Hi, I'm Emir. You'll find quick answers about me here. What brings you to my site?",
  tr: "Merhaba, ben Emir. Burada hakkımda merak ettiklerine hızlıca cevap bulabilirsin. Seni siteme ne getirdi?",
};

// ---------------------------------------------------------------------------
// Opening paths: the visitor says why they came, Emir replies to exactly that,
// then offers questions that fit. No answer appears before it was asked for.
// ---------------------------------------------------------------------------

export type OpeningPathId = "hiring" | "developer" | "project" | "curious";

export type OpeningPath = {
  id: OpeningPathId;
  label: Localized;
  reply: Localized;
  suggestions: string[];
  /** Shows the role choices under the reply. */
  asksRole?: boolean;
  compose?: { label: Localized; intent: ComposeIntent };
};

export const OPENING_PATHS: readonly OpeningPath[] = [
  {
    id: "hiring",
    label: { en: "I'm hiring", tr: "Ekibime birini arıyorum" },
    reply: {
      en: "Great, thanks for stopping by. Which role are you looking to fill?",
      tr: "Ne güzel, uğradığın için teşekkürler. Hangi rol için bakıyorsun?",
    },
    suggestions: ["summary", "availability", "cv"],
    asksRole: true,
  },
  {
    id: "developer",
    label: { en: "I'm a developer too", tr: "Ben de yazılımcıyım" },
    reply: {
      en: "Nice to meet a fellow developer. Where should we start?",
      tr: "Meslektaş görmek güzel. Nereden başlayalım?",
    },
    suggestions: ["stack", "hard-problem", "cek", "thesis"],
  },
  {
    id: "project",
    label: { en: "I have a project in mind", tr: "Aklımda bir proje var" },
    reply: {
      en: "I'd love to hear about it. I build websites, web apps and AI features. You can tell me now, or look around first.",
      tr: "Dinlemek isterim. Web sitesi, web uygulaması ve yapay zekâ özellikleri geliştiriyorum. Hemen anlatabilir ya da önce biraz göz atabilirsin.",
    },
    suggestions: ["project-process", "nef-ajans", "strengths"],
    compose: {
      label: { en: "Tell me about your project", tr: "Projeni anlat" },
      intent: "project",
    },
  },
  {
    id: "curious",
    label: { en: "Just getting to know you", tr: "Seni tanımak istiyorum" },
    reply: {
      en: "Welcome! What would you like to know first?",
      tr: "Hoş geldin! Önce neyi merak ediyorsun?",
    },
    suggestions: ["who", "why-ai", "proud", "hobbies"],
  },
];

export const PATH_BY_ID: Readonly<Record<string, OpeningPath>> =
  Object.fromEntries(OPENING_PATHS.map((p) => [p.id, p]));

// ---------------------------------------------------------------------------
// Role match: three proofs and one honest limit. No score, no percentage.
// ---------------------------------------------------------------------------

export type RoleId = "ai" | "fullstack" | "tools" | "other";

export type RoleProof = {
  text: Localized;
  label: Localized;
} & ({ href: string } | { entryId: string });

export type RoleProfile = {
  id: RoleId;
  label: Localized;
  intro: Localized;
  proofs: RoleProof[];
  limit?: Localized;
};

export const ROLE_PROFILES: readonly RoleProfile[] = [
  {
    id: "ai",
    label: { en: "AI Engineer", tr: "Yapay Zekâ Mühendisi" },
    intro: {
      en: "Here's what I'd bring to an AI role:",
      tr: "Bir yapay zekâ rolünde sunabileceklerim:",
    },
    proofs: [
      {
        text: {
          en: "I built Hit.AI, an assistant that compares job postings with a candidate's profile.",
          tr: "İş ilanlarını adayın profiliyle karşılaştıran Hit.AI'ı geliştirdim.",
        },
        label: { en: "See Hit.AI", tr: "Hit.AI'ı gör" },
        href: "/projects/hit-ai",
      },
      {
        text: {
          en: "In my thesis, I research how to choose the right AI model for a question.",
          tr: "Tezimde bir soru için doğru yapay zekâ modelinin nasıl seçileceğini araştırıyorum.",
        },
        label: { en: "About my thesis", tr: "Tezimi anlat" },
        entryId: "thesis",
      },
      {
        text: {
          en: "I'm an AMD ROCm Certified Associate and completed FlyRank's AI internship program.",
          tr: "AMD ROCm Certified Associate sertifikam var, FlyRank'in yapay zekâ staj programını da tamamladım.",
        },
        label: { en: "My certificates", tr: "Sertifikalarım" },
        entryId: "certificates",
      },
    ],
    limit: {
      en: "I haven't operated an AI product at large scale yet.",
      tr: "Henüz büyük ölçekte bir yapay zekâ ürünü işletmedim.",
    },
  },
  {
    id: "fullstack",
    label: { en: "Full-Stack / Front-end", tr: "Full-Stack / Front-end" },
    intro: {
      en: "Here's what I'd bring to a web role:",
      tr: "Bir web geliştirme rolünde sunabileceklerim:",
    },
    proofs: [
      {
        text: {
          en: "I build client websites from the first meeting to launch at Nef Ajans.",
          tr: "Nef Ajans'ta müşteri sitelerini ilk görüşmeden yayına kadar geliştiriyorum.",
        },
        label: { en: "About Nef Ajans", tr: "Nef Ajans'ı anlat" },
        entryId: "nef-ajans",
      },
      {
        text: {
          en: "This site runs on Next.js and TypeScript, with automated tests.",
          tr: "Bu site Next.js ve TypeScript ile çalışıyor, otomatik testleri de var.",
        },
        label: { en: "See the code", tr: "Kodu gör" },
        href: `${profile.socials.github}/emir-portfolio`,
      },
      {
        text: {
          en: "I completed FlyRank's Front-end AI Engineering internship track.",
          tr: "FlyRank'in Front-end AI Engineering staj programını tamamladım.",
        },
        label: { en: "Certificate", tr: "Sertifika" },
        href: "/certificates/flyrank-front-end-ai-engineering.pdf",
      },
    ],
    limit: {
      en: "I haven't worked in a large engineering team yet, and I'd love to.",
      tr: "Henüz büyük bir mühendislik ekibinde çalışmadım, ama çok isterim.",
    },
  },
  {
    id: "tools",
    label: { en: "Developer Tools / Testing", tr: "Geliştirici Araçları / Test" },
    intro: {
      en: "Here's what I'd bring to a tooling or quality role:",
      tr: "Araç geliştirme veya kalite rolünde sunabileceklerim:",
    },
    proofs: [
      {
        text: {
          en: "I develop Codex Engineering Kit in the open. It adds checks to AI-assisted coding.",
          tr: "Yapay zekâ destekli kodlamaya kontroller ekleyen Codex Engineering Kit'i açık kaynak geliştiriyorum.",
        },
        label: { en: "View on GitHub", tr: "GitHub'da incele" },
        href: CEK_REPO_URL,
      },
      {
        text: {
          en: "I publish results that didn't work, not just the good ones.",
          tr: "Yalnızca iyi sonuçları değil, işe yaramayanları da yayımlıyorum.",
        },
        label: { en: "See the results", tr: "Sonuçları gör" },
        href: `${CEK_REPO_URL}/blob/main/docs/benchmark.md`,
      },
      {
        text: {
          en: "I solved a hard performance problem in an online book reader.",
          tr: "Çevrim içi bir kitap okuyucuda zor bir performans sorununu çözdüm.",
        },
        label: { en: "Tell me the story", tr: "Hikâyesini anlat" },
        entryId: "hard-problem",
      },
    ],
    limit: {
      en: "The kit is still in beta, and its current setup targets Windows.",
      tr: "Araç hâlâ beta aşamasında ve mevcut kurulumu Windows'u hedefliyor.",
    },
  },
  {
    id: "other",
    label: { en: "Something else", tr: "Başka bir rol" },
    intro: {
      en: "Tell me a little about it and I'll answer honestly whether I'm a good fit. In general, I build web apps, add AI to products and test my work carefully.",
      tr: "Biraz anlatırsan uygun olup olmadığımı dürüstçe söylerim. Genel olarak web uygulamaları geliştiriyor, ürünlere yapay zekâ ekliyor ve işimi dikkatle test ediyorum.",
    },
    proofs: [],
  },
];

export const ROLE_BY_ID: Readonly<Record<string, RoleProfile>> =
  Object.fromEntries(ROLE_PROFILES.map((r) => [r.id, r]));

/** Plain text a recruiter can forward to their team. */
export function buildTeamSummary(roleId: RoleId, lang: Lang): string {
  const role = ROLE_BY_ID[roleId];
  const proofs = role.proofs.map((p) => `- ${p.text[lang]}`).join("\n");
  const links = [
    `Portfolio: ${SITE_URL}`,
    `CV: ${SITE_URL}${profile.socials.cv}`,
    `${lang === "tr" ? "E-posta" : "Email"}: ${profile.socials.email}`,
  ].join("\n");
  const intro =
    lang === "tr"
      ? "Muhammed Emir Aydın, son sınıf Bilgisayar Mühendisliği öğrencisi (Haziran 2027 mezunu olacak)."
      : "Muhammed Emir Aydın, final-year Computer Engineering student (graduating June 2027).";
  const availability =
    lang === "tr"
      ? "Uzaktan şimdiden haftada yaklaşık 25-30 saat, mezuniyetten sonra tam zamanlı çalışabilir."
      : "Available remotely now for about 25-30 hours a week, full-time after graduation.";
  const roleLine = `${lang === "tr" ? "Rol" : "Role"}: ${role.label[lang]}`;
  const proofBlock = proofs
    ? `${lang === "tr" ? "Kendi ifadesiyle" : "In his own words"}:\n${proofs}`
    : "";
  return [intro, roleLine, proofBlock, availability, links]
    .filter(Boolean)
    .join("\n\n");
}

// ---------------------------------------------------------------------------
// Messages to Emir
// ---------------------------------------------------------------------------

export function buildDraft(
  intent: ComposeIntent,
  lang: Lang,
  extra: { question?: string; roleId?: RoleId } = {}
): string {
  const tr = lang === "tr";
  const hello = tr ? "Merhaba Emir," : "Hi Emir,";
  if (intent === "role") {
    const role =
      extra.roleId && extra.roleId !== "other"
        ? ROLE_BY_ID[extra.roleId].label[lang]
        : null;
    if (role) {
      return tr
        ? `${hello}\n\nEkibimiz için şu rolde birini arıyoruz: ${role}.\n\n`
        : `${hello}\n\nWe're looking for someone for this role: ${role}.\n\n`;
    }
    return tr
      ? `${hello}\n\nEkibimiz için birini arıyoruz. Rol kısaca şöyle:\n\n`
      : `${hello}\n\nWe're looking for someone to join our team. In short, the role is:\n\n`;
  }
  if (intent === "project") {
    return tr
      ? `${hello}\n\nAklımda bir proje var. Kısaca:\n\n`
      : `${hello}\n\nI have a project in mind. In short:\n\n`;
  }
  if (intent === "question" && extra.question) {
    return tr
      ? `${hello}\n\nŞunu merak ediyorum: ${extra.question}\n`
      : `${hello}\n\nI'd like to ask you: ${extra.question}\n`;
  }
  return `${hello}\n\n`;
}
