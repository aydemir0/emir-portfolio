"use client";

import Link from "next/link";
import { useState } from "react";
import { buildTeamSummary, type Lang, type RoleProfile } from "../../data/ask-emir";
import styles from "./AskEmir.module.css";

const COPY = {
  limit: { en: "To be honest:", tr: "Açıkçası:" },
  write: { en: "Tell me about the role", tr: "Bana rolden bahset" },
  copy: { en: "Copy a summary for my team", tr: "Ekibim için özet kopyala" },
  copied: { en: "Summary copied", tr: "Özet kopyalandı" },
  copyFailed: { en: "Couldn't copy. Try the recruiter page", tr: "Kopyalanamadı. İşe alım sayfasını dene" },
} as const;

export function RoleMatch({
  lang,
  role,
  onAsk,
  onNavigate,
  onWrite,
}: {
  lang: Lang;
  role: RoleProfile;
  onAsk: (entryId: string) => void;
  onNavigate: () => void;
  onWrite: () => void;
}) {
  const [copyState, setCopyState] = useState<"idle" | "done" | "failed">("idle");

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildTeamSummary(role.id, lang));
      setCopyState("done");
    } catch {
      setCopyState("failed");
    }
  };

  return (
    <div data-testid="ask-emir-role-card">
      <p>{role.intro[lang]}</p>

      {role.proofs.length > 0 && (
        <ul className={styles.proofList}>
          {role.proofs.map((proof) => (
            <li key={proof.text.en}>
              <span>{proof.text[lang]}</span>
              {"entryId" in proof ? (
                <button
                  type="button"
                  className={styles.proofLink}
                  onClick={() => onAsk(proof.entryId)}
                >
                  {proof.label[lang]} <span aria-hidden="true">→</span>
                </button>
              ) : proof.href.startsWith("/") && !proof.href.endsWith(".pdf") ? (
                <Link
                  className={styles.proofLink}
                  href={proof.href}
                  onClick={onNavigate}
                >
                  {proof.label[lang]} <span aria-hidden="true">→</span>
                </Link>
              ) : (
                <a
                  className={styles.proofLink}
                  href={proof.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {proof.label[lang]} <span aria-hidden="true">↗</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      )}

      {role.limit && (
        <p className={styles.honestLimit}>
          <strong>{COPY.limit[lang]}</strong> {role.limit[lang]}
        </p>
      )}

      <div className={styles.bubbleActions}>
        <button
          type="button"
          className={`${styles.actionPill} ${styles.actionPillPrimary}`}
          onClick={onWrite}
        >
          {COPY.write[lang]} <span aria-hidden="true">→</span>
        </button>
        {role.proofs.length > 0 && (
          <button type="button" className={styles.actionPill} onClick={copySummary}>
            <span aria-live="polite">
              {copyState === "done"
                ? COPY.copied[lang]
                : copyState === "failed"
                  ? COPY.copyFailed[lang]
                  : COPY.copy[lang]}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
