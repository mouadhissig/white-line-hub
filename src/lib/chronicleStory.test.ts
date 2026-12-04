import { textDirection, wrapStory } from "./chronicleStory";

describe("multilingual story export", () => {
  it("uses right-to-left direction for Arabic", () => { expect(textDirection("… خلال أول تربص تعلمت الكثير")).toBe("rtl"); });
  it("uses left-to-right direction for French", () => { expect(textDirection("Pendant mon premier stage, j’ai appris.")).toBe("ltr"); });
  it("preserves French and Arabic text when wrapping", () => {
    const text = "Pendant mon stage تعلمت الكثير من زملائي";
    const lines = wrapStory(text, line => line.length * 10, 130);
    expect(lines.join(" ")).toBe(text);
    expect(lines.every(line => line.length <= 13)).toBe(true);
  });
  it("keeps long unspaced text inside the image", () => {
    const text = "ا".repeat(600);
    const lines = wrapStory(text, line => line.length * 10, 100);
    expect(lines.join("")).toBe(text);
    expect(lines.every(line => line.length <= 10)).toBe(true);
  });
});
