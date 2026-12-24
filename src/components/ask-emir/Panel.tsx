"use client";

import type { TeaserTarget } from "../../lib/ask-emir/engine";
import type { AskEmirLang } from "./AskEmirProvider";
import styles from "./AskEmir.module.css";

export default function Panel({
  lang,
  onClose,
}: {
  lang: AskEmirLang;
  onChangeLang: (next: AskEmirLang) => void;
  onClose: () => void;
  pendingTarget: TeaserTarget | null;
  onConsumePendingTarget: () => void;
}) {
  return (
    <section
      lang={lang}
      aria-label={lang === "tr" ? "Emir'e Sor" : "Ask Emir"}
      className={styles.panel}
    >
      <div className={styles.panelHeader}>
        <strong className={styles.brandTitle}>
          {lang === "tr" ? "Emir'e Sor" : "Ask Emir"}
        </strong>
        <button
          type="button"
          className={styles.iconHeaderBtn}
          aria-label={lang === "tr" ? "Kapat" : "Close"}
          onClick={onClose}
        >
          ×
        </button>
      </div>
    </section>
  );
}
