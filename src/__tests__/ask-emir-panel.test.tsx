import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AskEmirProvider } from "../components/ask-emir/AskEmirProvider";
import Panel, {
  clearInMemoryAskEmirQueriesForTest,
} from "../components/ask-emir/Panel";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

describe("Ask Emir — Phase 2 Panel, Privacy & Teaser", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    clearInMemoryAskEmirQueriesForTest();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("PRIVACY (Correction 1): never persists typed search text to localStorage or sessionStorage, and renders generic placeholder after reload", () => {
    const secretQuery = "UniqueSecretQuestionXYZ987";

    const { unmount } = render(
      <Panel
        lang="en"
        onChangeLang={() => {}}
        onClose={() => {}}
        pendingTarget={null}
        onConsumePendingTarget={() => {}}
      />
    );

    const searchInput = screen.getByTestId("ask-emir-search-input");
    fireEvent.change(searchInput, { target: { value: secretQuery } });

    // Check storage while typing
    expect(JSON.stringify(localStorage)).not.toContain(secretQuery);
    expect(JSON.stringify(sessionStorage)).not.toContain(secretQuery);

    // Submit no-match query
    fireEvent.submit(searchInput.closest("form")!);

    // Visible in memory during current session
    expect(screen.getByText(secretQuery)).toBeInTheDocument();
    expect(
      screen.getByText(
        /I don't have a ready answer for that/i
      )
    ).toBeInTheDocument();

    // Verify storage NEVER contains the typed query
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      expect(localStorage.getItem(k)).not.toContain(secretQuery);
    }
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i)!;
      expect(sessionStorage.getItem(k)).not.toContain(secretQuery);
    }

    // Simulate page reload: unmount, wipe JS memory, re-mount from sessionStorage
    unmount();
    clearInMemoryAskEmirQueriesForTest();

    render(
      <Panel
        lang="en"
        onChangeLang={() => {}}
        onClose={() => {}}
        pendingTarget={null}
        onConsumePendingTarget={() => {}}
      />
    );

    expect(screen.queryByText(secretQuery)).toBeNull();
    expect(
      screen.getByText("A question I haven't answered yet")
    ).toBeInTheDocument();
  });

  it("switches EN | TR language, re-renders conversation in target language, and keeps visitor-typed input intact", () => {
    vi.useFakeTimers();

    const Wrapper = () => {
      const [lang, setLang] = useStateForTest("en");
      return (
        <Panel
          lang={lang}
          onChangeLang={setLang}
          onClose={() => {}}
          pendingTarget={null}
          onConsumePendingTarget={() => {}}
        />
      );
    };

    render(<Wrapper />);

    fireEvent.click(screen.getByRole("button", { name: /I'm a developer too/i }));
    // The visitor sees exactly what they chose, right away
    expect(screen.getByText("I'm a developer too")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(400);
    });
    // ...and a reply to that choice, not an answer to something they never asked
    expect(screen.getByText(/Nice to meet a fellow developer/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Which technologies do you use/i })
    ).toBeInTheDocument();

    // Type something into search without submitting
    const input = screen.getByTestId("ask-emir-search-input") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "My Untranslated Draft" } });

    // Switch EN -> TR
    fireEvent.click(screen.getByTestId("ask-emir-lang-switch"));

    // Conversation re-rendered in Turkish
    expect(
      screen.getByText(/Meslektaş görmek güzel/i)
    ).toBeInTheDocument();
    // Visitor's typed text was NOT overwritten
    expect(input.value).toBe("My Untranslated Draft");
  });

  it("shows curiosity teaser only after 8s AND user interaction, and only once per session", () => {
    vi.useFakeTimers();

    render(
      <AskEmirProvider>
        <div id="work" style={{ height: 800 }} />
      </AskEmirProvider>
    );

    // Not shown at 0s or at 8s without scroll/click
    act(() => {
      vi.advanceTimersByTime(8500);
    });
    expect(screen.queryByTestId("ask-emir-teaser")).toBeNull();

    // Now user scrolls -> both conditions satisfied, teaser appears
    act(() => {
      fireEvent.scroll(window);
    });
    expect(screen.getByTestId("ask-emir-teaser")).toBeInTheDocument();

    // Auto-hides after 8s and never shows again in the same session
    act(() => {
      vi.advanceTimersByTime(8100);
    });
    expect(screen.queryByTestId("ask-emir-teaser")).toBeNull();

    act(() => {
      fireEvent.click(window);
      vi.advanceTimersByTime(10000);
    });
    expect(screen.queryByTestId("ask-emir-teaser")).toBeNull();
  });

  it("returns keyboard focus to the newly remounted launcher when closed via Escape", async () => {
    render(
      <AskEmirProvider>
        <div>Page body</div>
      </AskEmirProvider>
    );

    const launcherBefore = screen.getByTestId("ask-emir-launcher");
    fireEvent.click(launcherBefore);

    const panel = await screen.findByTestId("ask-emir-panel");
    expect(panel).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });

    const launcherAfter = screen.getByTestId("ask-emir-launcher");
    expect(document.activeElement).toBe(launcherAfter);
  });
});

import { useState } from "react";
import type { AskEmirLang } from "../components/ask-emir/AskEmirProvider";
function useStateForTest(initial: AskEmirLang) {
  return useState<AskEmirLang>(initial);
}
