"use client";

import { useEffect, useRef, useState } from "react";
import {
  buildDraft,
  type ComposeIntent,
  type Lang,
  type RoleId,
} from "../../data/ask-emir";
import { profile } from "../../data/profile";
import { sendContactMessage } from "../../lib/sendContactMessage";
import styles from "./AskEmir.module.css";

export type ComposeRequest = {
  intent: ComposeIntent;
  question?: string;
  roleId?: RoleId;
};

type Step = "message" | "sender" | "preview" | "sent";
type Failure = "rate-limit" | "invalid" | "server" | "network";

type Draft = {
  message: string;
  /** The generated text; while the message still equals it, nothing was written. */
  prefill: string;
  name: string;
  email: string;
  step: Exclude<Step, "sent">;
};

/**
 * The draft lives in memory only: it survives closing the panel or changing
 * page, and it is never written to localStorage or sessionStorage.
 */
let memoryDraft: Draft | null = null;

export function clearDraftForTest(): void {
  memoryDraft = null;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const COPY = {
  back: { en: "Back", tr: "Geri" },
  toChat: { en: "Back to chat", tr: "Sohbete dön" },
  messageTitle: { en: "What would you like to tell me?", tr: "Bana ne yazmak istersin?" },
  messageLabel: { en: "Your message", tr: "Mesajın" },
  next: { en: "Continue", tr: "Devam et" },
  senderTitle: { en: "Where should I reply?", tr: "Sana nereden cevap yazayım?" },
  name: { en: "Your name", tr: "Adın" },
  email: { en: "Your email", tr: "E-posta adresin" },
  previewTitle: { en: "Ready to send?", tr: "Göndermeye hazır mısın?" },
  from: { en: "From", tr: "Gönderen" },
  edit: { en: "Edit message", tr: "Mesajı düzenle" },
  send: { en: "Send to Emir", tr: "Emir'e gönder" },
  sending: { en: "Sending...", tr: "Gönderiliyor..." },
  note: {
    en: "Goes straight to my inbox. No newsletter.",
    tr: "Doğrudan e-postama gelir. Bülten yok.",
  },
  sentTitle: { en: "Got it, thank you!", tr: "Mesajın ulaştı, teşekkürler!" },
  sentText: {
    en: "I read these myself and I'll reply by email.",
    tr: "Bunları kendim okuyorum, sana e-postayla cevap yazacağım.",
  },
  schedule: { en: "Schedule a call", tr: "Görüşme planla" },
  cv: { en: "Download CV", tr: "CV'yi indir" },
  copy: { en: "Copy message", tr: "Mesajı kopyala" },
  copied: { en: "Copied", tr: "Kopyalandı" },
  copyFailed: { en: "Select the text to copy it", tr: "Metni seçip kopyala" },
  needMessage: { en: "Please write a short message first.", tr: "Önce kısa bir mesaj yaz." },
  needName: { en: "Please enter your name.", tr: "Adını yaz." },
  needEmail: {
    en: "Please check your email address.",
    tr: "E-posta adresini kontrol et.",
  },
} as const;

const FAILURE_COPY: Record<Failure, { en: string; tr: string }> = {
  "rate-limit": {
    en: "Too many messages were sent in a short time. Wait a minute and try again.",
    tr: "Kısa sürede çok fazla mesaj gönderildi. Bir dakika bekleyip tekrar dene.",
  },
  invalid: {
    en: "Something in the form wasn't accepted. Check your name and email.",
    tr: "Formdaki bir bilgi kabul edilmedi. Adını ve e-postanı kontrol et.",
  },
  server: {
    en: "Your message couldn't be sent. It's still here, so nothing is lost.",
    tr: "Mesajın gönderilemedi. Yazdıkların duruyor, hiçbir şey kaybolmadı.",
  },
  network: {
    en: "There seems to be a connection problem. Your message is still here.",
    tr: "Bağlantı sorunu var gibi görünüyor. Mesajın hâlâ burada.",
  },
};

function createDraft(request: ComposeRequest, lang: Lang): Draft {
  const prefill = buildDraft(request.intent, lang, request);
  const saved = memoryDraft;
  // Never replace something the visitor wrote.
  if (saved && saved.message.trim() !== saved.prefill.trim() && saved.message.trim()) {
    return saved;
  }
  return {
    message: prefill,
    prefill,
    name: saved?.name ?? "",
    email: saved?.email ?? "",
    step: "message",
  };
}

export function Composer({
  lang,
  request,
  onExit,
}: {
  lang: Lang;
  request: ComposeRequest;
  onExit: () => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => createDraft(request, lang));
  const [sent, setSent] = useState(false);
  const [website, setWebsite] = useState("");
  const [problem, setProblem] = useState<"message" | "name" | "email" | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [sending, setSending] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "done" | "failed">("idle");
  const sendingRef = useRef(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const step: Step = sent ? "sent" : draft.step;

  useEffect(() => {
    memoryDraft = sent ? null : draft;
  }, [draft, sent]);

  // Put the cursor where the next action is.
  useEffect(() => {
    const target = rootRef.current?.querySelector<HTMLElement>("[data-autofocus]");
    if (!target) return;
    target.focus({ preventScroll: true });
    if (target instanceof HTMLTextAreaElement) {
      const end = target.value.length;
      target.setSelectionRange(end, end);
    }
  }, [step]);

  const update = (patch: Partial<Draft>) => {
    setProblem(null);
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const goBack = () => {
    setFailure(null);
    if (step === "preview") update({ step: "sender" });
    else if (step === "sender") update({ step: "message" });
    else onExit();
  };

  const submitMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.message.trim();
    const isOnlyPrefill =
      request.intent !== "question" && text === draft.prefill.trim();
    if (!text || isOnlyPrefill) {
      setProblem("message");
      return;
    }
    update({ step: "sender" });
  };

  const submitSender = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      setProblem("name");
      return;
    }
    if (!EMAIL_PATTERN.test(draft.email.trim())) {
      setProblem("email");
      return;
    }
    update({ step: "preview" });
  };

  const send = async () => {
    // The ref blocks a second click before React re-renders the button.
    if (sendingRef.current) return;
    sendingRef.current = true;
    setSending(true);
    setFailure(null);
    setCopyState("idle");
    const result = await sendContactMessage({
      name: draft.name.trim(),
      email: draft.email.trim(),
      message: draft.message.trim(),
      website,
      source: "ask-emir",
    });
    sendingRef.current = false;
    setSending(false);
    if (result.ok) {
      memoryDraft = null;
      setSent(true);
    } else {
      setFailure(result.reason);
    }
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(draft.message.trim());
      setCopyState("done");
    } catch {
      setCopyState("failed");
    }
  };

  if (step === "sent") {
    return (
      <div ref={rootRef} className={styles.composer} data-testid="ask-emir-composer">
        <div className={styles.composerSent} role="status">
          <h3 className={styles.composerTitle}>{COPY.sentTitle[lang]}</h3>
          <p>{COPY.sentText[lang]}</p>
        </div>
        <div className={styles.bubbleActions}>
          <a
            className={styles.actionPill}
            href={profile.socials.calendar}
            target="_blank"
            rel="noopener noreferrer"
          >
            {COPY.schedule[lang]} <span aria-hidden="true">↗</span>
          </a>
          <a className={styles.actionPill} href={profile.socials.cv} download>
            {COPY.cv[lang]} <span aria-hidden="true">↓</span>
          </a>
        </div>
        <button
          type="button"
          data-autofocus
          className={styles.composerBack}
          onClick={onExit}
        >
          <span aria-hidden="true">←</span> {COPY.toChat[lang]}
        </button>
      </div>
    );
  }

  const stepNumber = step === "message" ? 1 : step === "sender" ? 2 : 3;

  return (
    <div ref={rootRef} className={styles.composer} data-testid="ask-emir-composer">
      <div className={styles.composerTop}>
        <button type="button" className={styles.composerBack} onClick={goBack}>
          <span aria-hidden="true">←</span>{" "}
          {step === "message" ? COPY.toChat[lang] : COPY.back[lang]}
        </button>
        <span className={styles.composerStep}>{stepNumber}/3</span>
      </div>

      {step === "message" && (
        <form onSubmit={submitMessage} className={styles.composerForm} noValidate>
          <label htmlFor="ask-emir-message" className={styles.composerTitle}>
            {COPY.messageTitle[lang]}
          </label>
          <textarea
            id="ask-emir-message"
            data-autofocus
            rows={7}
            maxLength={5000}
            value={draft.message}
            onChange={(e) => update({ message: e.target.value })}
            aria-invalid={problem === "message"}
            aria-describedby={problem === "message" ? "ask-emir-problem" : undefined}
            className={styles.composerField}
          />
          {problem === "message" && (
            <p id="ask-emir-problem" role="alert" className={styles.composerProblem}>
              {COPY.needMessage[lang]}
            </p>
          )}
          <button type="submit" className={styles.primaryBtn}>
            {COPY.next[lang]}
          </button>
        </form>
      )}

      {step === "sender" && (
        <form onSubmit={submitSender} className={styles.composerForm} noValidate>
          <h3 className={styles.composerTitle}>{COPY.senderTitle[lang]}</h3>
          <label htmlFor="ask-emir-name" className={styles.composerLabel}>
            {COPY.name[lang]}
          </label>
          <input
            id="ask-emir-name"
            data-autofocus
            autoComplete="name"
            maxLength={100}
            value={draft.name}
            onChange={(e) => update({ name: e.target.value })}
            aria-invalid={problem === "name"}
            aria-describedby={problem === "name" ? "ask-emir-problem" : undefined}
            className={styles.composerField}
          />
          <label htmlFor="ask-emir-email" className={styles.composerLabel}>
            {COPY.email[lang]}
          </label>
          <input
            id="ask-emir-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={254}
            value={draft.email}
            onChange={(e) => update({ email: e.target.value })}
            aria-invalid={problem === "email"}
            aria-describedby={problem === "email" ? "ask-emir-problem" : undefined}
            className={styles.composerField}
          />
          {/* Honeypot: hidden from people, filled only by bots */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="ask-emir-website">Website</label>
            <input
              id="ask-emir-website"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>
          {(problem === "name" || problem === "email") && (
            <p id="ask-emir-problem" role="alert" className={styles.composerProblem}>
              {problem === "name" ? COPY.needName[lang] : COPY.needEmail[lang]}
            </p>
          )}
          <button type="submit" className={styles.primaryBtn}>
            {COPY.next[lang]}
          </button>
        </form>
      )}

      {step === "preview" && (
        <div className={styles.composerForm}>
          <h3 className={styles.composerTitle}>{COPY.previewTitle[lang]}</h3>
          <div className={styles.previewCard}>
            <p className={styles.previewFrom}>
              {COPY.from[lang]}: <strong>{draft.name.trim()}</strong>
              <br />
              {draft.email.trim()}
            </p>
            <p className={styles.previewMessage}>{draft.message.trim()}</p>
          </div>

          {failure && (
            <div role="alert" className={styles.composerFailure}>
              <p>{FAILURE_COPY[failure][lang]}</p>
              <div className={styles.bubbleActions}>
                <button type="button" className={styles.actionPill} onClick={copyMessage}>
                  {copyState === "done"
                    ? COPY.copied[lang]
                    : copyState === "failed"
                      ? COPY.copyFailed[lang]
                      : COPY.copy[lang]}
                </button>
                <a className={styles.actionPill} href={`mailto:${profile.socials.email}`}>
                  {profile.socials.email}
                </a>
              </div>
            </div>
          )}

          <button
            type="button"
            data-autofocus
            className={styles.primaryBtn}
            onClick={send}
            disabled={sending}
          >
            {sending ? COPY.sending[lang] : COPY.send[lang]}
          </button>
          <p className={styles.composerNote}>{COPY.note[lang]}</p>
          <button
            type="button"
            className={styles.composerBack}
            onClick={() => {
              setFailure(null);
              update({ step: "message" });
            }}
          >
            {COPY.edit[lang]}
          </button>
        </div>
      )}
    </div>
  );
}
