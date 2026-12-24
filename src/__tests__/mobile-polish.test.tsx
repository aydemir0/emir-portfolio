import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "../app/page";

describe("Phase 4 — Mobile bottom bar visibility & focus safety", () => {
  it("starts hidden & unfocusable while hero CTAs are on screen, shows mid-page, and hides on dialogs/menu/footer", () => {
    render(<Home />);

    const strip = screen.getByTestId("mobile-action-strip");
    const links = Array.from(strip.querySelectorAll("a"));

    // Hidden initially at top of page while hero CTAs are visible
    expect(strip).toHaveAttribute("data-visible", "false");
    expect(strip).toHaveAttribute("aria-hidden", "true");
    links.forEach((a) => expect(a).toHaveAttribute("tabindex", "-1"));

    // Simulate scrolling mid-page (hero CTAs above viewport, footer still below viewport)
    const contactSection = document.getElementById("contact")!;
    const ctasContainer = screen.getByRole("button", {
      name: /Work With Me/i,
    }).parentElement!;

    ctasContainer.getBoundingClientRect = () =>
      ({
        top: -320,
        bottom: -260,
        left: 0,
        right: 375,
        width: 350,
        height: 48,
        x: 0,
        y: -320,
        toJSON: () => ({}),
      }) as DOMRect;

    contactSection.getBoundingClientRect = () =>
      ({
        top: 1800,
        bottom: 2400,
        left: 0,
        right: 375,
        width: 375,
        height: 600,
        x: 0,
        y: 1800,
        toJSON: () => ({}),
      }) as DOMRect;

    act(() => {
      fireEvent.scroll(window);
    });

    expect(strip).toHaveAttribute("data-visible", "true");
    expect(strip).toHaveAttribute("aria-hidden", "false");
    links.forEach((a) => expect(a).not.toHaveAttribute("tabindex", "-1"));

    // Opening mobile menu hides and unfocuses the bottom bar
    const menuBtn = screen.getByRole("button", { name: /Toggle navigation menu/i });
    fireEvent.click(menuBtn);
    expect(strip).toHaveAttribute("data-visible", "false");
    links.forEach((a) => expect(a).toHaveAttribute("tabindex", "-1"));

    // Closing mobile menu restores mid-page visibility
    fireEvent.keyDown(window, { key: "Escape" });
    expect(strip).toHaveAttribute("data-visible", "true");

    // Reaching footer contact section hides the bottom bar again
    contactSection.getBoundingClientRect = () =>
      ({
        top: 620,
        bottom: 1220,
        left: 0,
        right: 375,
        width: 375,
        height: 600,
        x: 0,
        y: 620,
        toJSON: () => ({}),
      }) as DOMRect;

    act(() => {
      fireEvent.scroll(window);
    });

    expect(strip).toHaveAttribute("data-visible", "false");
    links.forEach((a) => expect(a).toHaveAttribute("tabindex", "-1"));
  });

  it("moves and traps keyboard Tab focus inside mobile menu and contact dialog", () => {
    render(<Home />);

    const menuBtn = screen.getByRole("button", { name: /Toggle navigation menu/i });
    fireEvent.click(menuBtn);

    const mobileNav = screen.getByRole("navigation", { name: /Mobile navigation/i });
    expect(mobileNav.contains(document.activeElement)).toBe(true);

    // Tabbing from last focusable item inside drawer wraps to first item inside drawer
    const focusables = mobileNav.querySelectorAll<HTMLElement>("a[href], button");
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    last.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(first);

    fireEvent.keyDown(window, { key: "Escape" });

    // Contact dialog focus trap
    const workWithMe = screen.getByRole("button", { name: /Work With Me/i });
    fireEvent.click(workWithMe);
    const dialog = screen.getByRole("dialog", { name: /Get in touch/i });
    expect(dialog.contains(document.activeElement)).toBe(true);
  });
});
