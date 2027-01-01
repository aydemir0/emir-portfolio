import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HeroKineticName } from "../components/KineticTitle";

describe("hero name and browser translation", () => {
  it("is excluded from translation and read as one full name", () => {
    render(
      <HeroKineticName
        words={["Muhammed", "Emir", "Aydın"]}
        wordClassNames={["a", "b", "c"]}
        srText="Muhammed Emir Aydın"
        headingClassName="hero"
      />
    );
    const heading = screen.getByRole("heading", { name: "Muhammed Emir Aydın" });
    expect(heading).toHaveAttribute("translate", "no");
    expect(heading).toHaveClass("notranslate", "hero");
    for (const letter of heading.querySelectorAll("[data-font]")) {
      expect(letter.closest('[aria-hidden="true"]')).not.toBeNull();
    }
  });
});
