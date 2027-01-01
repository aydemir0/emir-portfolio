import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CycleText, HeroKineticName } from "../components/KineticTitle";

describe("letter-split text and browser translation", () => {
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

  it("keeps other letter-split headings out of translation too", () => {
    const { container } = render(<CycleText text="What I build" animate={false} />);
    expect(container.firstChild).toHaveAttribute("translate", "no");
    expect(container.firstChild).toHaveClass("notranslate");
  });
});
