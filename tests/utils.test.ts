import {
  normalizeArabic,
  formatBlockquoteAyahs,
  formatCalloutAyahs,
  parseAyahNoteTags,
  withTagsFrontmatter,
} from "../src/utils";

describe("normalizeArabicChars", () => {
  it.each([
    { input: "", expected: "" },
    { input: "عَلَىٰ", expected: "على" },
    { input: "أَعْلَمُ", expected: "اعلم" },
    { input: "الرَّحْمَٰنِ", expected: "الرحمن" },
    { input: "اللَّهِ ۗ وَاللَّهُ", expected: "الله والله" },
    { input: "أُولَٰئِكَ", expected: "اولئك" },
  ])("normalizes '$input' as '$expected'", ({ input, expected }) => {
    expect(normalizeArabic(input)).toBe(expected);
  });
});

describe("parseAyahNoteTags", () => {
  it.each([
    { input: "", expected: [] },
    { input: "   ", expected: [] },
    { input: "quran", expected: ["quran"] },
    { input: " quran, ayah ", expected: ["quran", "ayah"] },
    { input: "#quran, ##ayah", expected: ["quran", "ayah"] },
    { input: "quran, #quran, ayah,", expected: ["quran", "ayah"] },
  ])("parses '$input' as $expected", ({ input, expected }) => {
    expect(parseAyahNoteTags(input)).toEqual(expected);
  });
});

describe("formatBlockquoteAyahs", () => {
  const ayahs = [
    { ayah_id: 1, text: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ" },
    { ayah_id: 2, text: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ" },
  ];

  test("does not produce trailing > on an empty line (regression)", () => {
    const result = formatBlockquoteAyahs("الفاتحة", ayahs);
    const lines = result.split("\n");
    const trailingGtLines = lines.filter(
      (line) => line.trim() === ">" && lines.indexOf(line) > 0,
    );
    // The only standalone ">" line should be the blank continuation after the header
    expect(trailingGtLines.length).toBe(1);
    expect(result).not.toMatch(/>\n$/);
  });

  test("formats blockquote with numbered ayahs", () => {
    const result = formatBlockquoteAyahs("الفاتحة", ayahs);
    expect(result).toBe(
      "> ## الفاتحة\n>\n> 1. بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\n> 2. الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ\n",
    );
  });
});

describe("formatCalloutAyahs", () => {
  const ayahs = [
    { ayah_id: 1, text: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ" },
    { ayah_id: 2, text: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ" },
  ];

  test("does not produce trailing > on an empty line (regression)", () => {
    const result = formatCalloutAyahs("الفاتحة", ayahs);
    const lines = result.split("\n");
    const trailingOnlyGt = lines.filter(
      (line, i) => i > 0 && line.trim() === ">",
    );
    expect(trailingOnlyGt).toHaveLength(0);
    expect(result).not.toMatch(/\n>\n$/);
  });

  test("formats callout with inline ayahs and default type", () => {
    const result = formatCalloutAyahs("الفاتحة", ayahs);
    expect(result).toBe(
      "> [!quran] الفاتحة\n> بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ (1) الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ (2) \n",
    );
  });

  test("uses custom callout type when provided", () => {
    const result = formatCalloutAyahs("الفاتحة", ayahs, "quran-ayah");
    expect(result).toContain("> [!quran-ayah] الفاتحة");
  });
});

describe("withTagsFrontmatter", () => {
  test("returns content unchanged when there are no tags", () => {
    const content = "> [!quran] Al-Fatihah\n> text (1)\n";
    expect(withTagsFrontmatter(content, " ,  , ##")).toBe(content);
  });

  test("prepends tags frontmatter when tags are provided", () => {
    const content = "> [!quran] Al-Fatihah\n> text (1)\n";
    expect(withTagsFrontmatter(content, "#quran, ayah, #quran")).toBe(
      "---\ntags:\n  - quran\n  - ayah\n---\n> [!quran] Al-Fatihah\n> text (1)\n",
    );
  });
});
