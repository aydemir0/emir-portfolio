import { act, fireEvent, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Navbar } from "../components/Navbar";

describe("Phase 3 — Navbar scroll surface & pointer-events", () => {
  it("stays transparent & pointer-events-none at top, and transitions after 24px scroll", () => {
    Object.defineProperty(window, "scrollY", { writable: true, value: 0 });
    const { container } = render(<Navbar isHomePage />);
    const header = container.querySelector("header")!;
    const inner = header.firstElementChild!;

    expect(header).toHaveAttribute("data-scrolled", "false");
    expect(header.className).toContain("pointer-events-none");
    expect(inner.className).toContain("h-[5.25rem]");

    act(() => {
      Object.defineProperty(window, "scrollY", { writable: true, value: 48 });
      fireEvent.scroll(window);
    });

    expect(header).toHaveAttribute("data-scrolled", "true");
    expect(header.className).toContain("pointer-events-auto");
    expect(header.className).toContain("backdrop-blur-md");
    expect(inner.className).toContain("h-[60px]");
    expect(inner.className).toContain("md:h-[68px]");

    act(() => {
      Object.defineProperty(window, "scrollY", { writable: true, value: 8 });
      fireEvent.scroll(window);
    });

    expect(header).toHaveAttribute("data-scrolled", "false");
    expect(header.className).toContain("pointer-events-none");
  });
});
