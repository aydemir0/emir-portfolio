import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import ContactForm from "../components/ContactForm";
import type { AskEmirLang } from "../components/ask-emir/AskEmirProvider";
import { clearDraftForTest } from "../components/ask-emir/Composer";
import Panel, {
  clearInMemoryAskEmirQueriesForTest,
} from "../components/ask-emir/Panel";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const fetchMock = vi.fn();

function Harness({ initial = "en" }: { initial?: AskEmirLang }) {
  const [lang, setLang] = useState<AskEmirLang>(initial);
  return (
    <Panel
      lang={lang}
      onChangeLang={setLang}
      onClose={() => {}}
      pendingTarget={null}
      onConsumePendingTarget={() => {}}
    />
  );
}

const click = (name: RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const messageBox = () =>
  screen.getByLabelText(/What would you like to tell me|Bana ne yazmak/i) as HTMLTextAreaElement;

function goToPreview(message = "Hi Emir, coffee next week?") {
  fireEvent.click(screen.getByTestId("ask-emir-write-btn"));
  fireEvent.change(messageBox(), { target: { value: message } });
  click(/^Continue$/);
  fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Ada" } });
  fireEvent.change(screen.getByLabelText("Your email"), {
    target: { value: "ada@example.com" },
  });
  click(/^Continue$/);
}

describe("Ask Emir — paths, role card and composer", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    clearDraftForTest();
    clearInMemoryAskEmirQueriesForTest();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("reduce"),
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
  });

  it("hiring path asks for the role, then shows proofs, the honest limit and a prefilled message", () => {
    render(<Harness />);
    click(/I'm hiring/);
    expect(screen.getByText(/Which role are you looking to fill/)).toBeInTheDocument();
    click(/Full-Stack/);
    expect(screen.getByText(/large engineering team yet, and I'd love to/)).toBeInTheDocument();
    expect(screen.queryByTestId("ask-emir-invite")).toBeNull();
    click(/Tell me about the role/);
    expect(messageBox().value).toContain("Full-Stack / Front-end");
  });

  it("works the same way in Turkish", () => {
    render(<Harness initial="tr" />);
    click(/Ekibime birini arıyorum/);
    click(/Yapay Zekâ Mühendisi/);
    click(/Bana rolden bahset/);
    expect(messageBox().value).toContain("Yapay Zekâ Mühendisi");
  });

  it("turns an unanswered search into a message with the question filled in", () => {
    render(<Harness />);
    const input = screen.getByTestId("ask-emir-search-input");
    fireEvent.change(input, { target: { value: "Zeppelin license?" } });
    fireEvent.submit(input.closest("form")!);
    click(/Send me this question/);
    expect(messageBox().value).toContain("Zeppelin license?");
    click(/^Continue$/);
    expect(screen.getByLabelText("Your name")).toBeInTheDocument();
  });

  it("does not accept an untouched template or a broken email", () => {
    render(<Harness />);
    fireEvent.click(screen.getByTestId("ask-emir-write-btn"));
    click(/^Continue$/);
    expect(screen.getByRole("alert")).toHaveTextContent(/write a short message/i);
    fireEvent.change(messageBox(), { target: { value: "Hello there" } });
    click(/^Continue$/);
    fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Ada" } });
    fireEvent.change(screen.getByLabelText("Your email"), { target: { value: "nope" } });
    click(/^Continue$/);
    expect(screen.getByRole("alert")).toHaveTextContent(/email/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends only after confirmation, once even on a double click, with nothing hidden", async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200 });
    render(<Harness />);
    goToPreview();
    expect(fetchMock).not.toHaveBeenCalled();
    const send = screen.getByRole("button", { name: /Send to Emir/ });
    fireEvent.click(send);
    fireEvent.click(send);
    expect(await screen.findByText(/Got it, thank you/)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      name: "Ada",
      email: "ada@example.com",
      message: "Hi Emir, coffee next week?",
      website: "",
      source: "ask-emir",
    });
  });

  const notJson = async () => {
    throw new SyntaxError("Unexpected token <");
  };
  it.each([
    ["429 without JSON", () => Promise.resolve({ ok: false, status: 429, json: notJson }), /Too many messages/],
    ["500", () => Promise.resolve({ ok: false, status: 500, json: async () => ({ error: "x" }) }), /couldn't be sent/],
    ["network failure", () => Promise.reject(new TypeError("Failed to fetch")), /connection problem/],
  ])("keeps the message after: %s", async (_name, respond, text) => {
    fetchMock.mockImplementation(respond);
    render(<Harness />);
    goToPreview("A message I care about");
    click(/Send to Emir/);
    expect(await screen.findByText(text)).toBeInTheDocument();
    expect(screen.getByText("A message I care about")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Copy message/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Send to Emir/ })).toBeEnabled();
  });

  it("keeps a draft when the panel closes or the language changes, and never stores it", () => {
    const { unmount } = render(<Harness />);
    goToPreview("Very private words");
    fireEvent.click(screen.getByTestId("ask-emir-lang-switch"));
    expect(screen.getByText("Very private words")).toBeInTheDocument();
    const stored = JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage });
    for (const secret of ["Very private words", "Ada", "ada@example.com"]) {
      expect(stored).not.toContain(secret);
    }
    unmount();
    render(<Harness />);
    fireEvent.click(screen.getByTestId("ask-emir-write-btn"));
    expect(screen.getByText("Very private words")).toBeInTheDocument();
  });

  it("asks what the visitor works on after four answers and respects 'Not now'", () => {
    render(<Harness />);
    click(/Just getting to know you/);
    click(/Who are you/);
    for (let i = 0; i < 3; i++) {
      expect(screen.queryByTestId("ask-emir-invite")).toBeNull();
      const chips = screen.getByTestId("ask-emir-followups").querySelectorAll("button");
      fireEvent.click(chips[0]);
    }
    expect(screen.getByText(/What are you working on/)).toBeInTheDocument();
    click(/Not now/);
    expect(screen.queryByTestId("ask-emir-invite")).toBeNull();
  });

  it("ContactForm also survives a 429 without JSON", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 429, json: notJson });
    render(<ContactForm />);
    fireEvent.change(screen.getByLabelText(/Name/i), { target: { value: "Ada" } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: "a@b.co" } });
    fireEvent.change(screen.getByLabelText(/Message/i), { target: { value: "Keep me" } });
    fireEvent.click(screen.getByRole("button", { name: /Send message/i }));
    await waitFor(() => expect(screen.getByText(/Too many messages/)).toBeInTheDocument());
    expect(screen.getByLabelText(/Message/i)).toHaveValue("Keep me");
  });
});
