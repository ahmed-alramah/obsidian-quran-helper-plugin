// Function to normalize Arabic text
export function normalizeArabic(text: string): string {
  return (
    text
      // Remove diacritics (tashkeel)
      .replace(/[\u0617-\u061A\u06d6\u06d7\u064B-\u0652]/g, "")
      // Remove small alef (alef khanjariya)
      .replace(/\u0670/g, "")
      // Normalize alef variants
      .replace(/[\u0622\u0623\u0625]/g, "\u0627")
      // Normalize taa marbuta
      .replace(/\u06C3/g, "\u0629")
      // Normalize waw variants
      .replace(/\u0624/g, "\u0648")
      // Remove extended arabic letters
      .replace(/[\u06D5\u06EE\u06EF]/g, "")
      // Remove small kasra
      .replace(/\u061A/g, "")
      // Remove any remaining double spaces
      .replace(/\s+/g, " ")
  );
}

interface FormattableAyah {
  ayah_id: number;
  text: string;
}

export function formatBlockquoteAyahs(
  header: string,
  ayahs: FormattableAyah[],
): string {
  let content = `> ## ${header}\n>\n`;
  ayahs.forEach((ayah) => {
    content += `> ${ayah.ayah_id}. ${ayah.text}\n`;
  });
  return content;
}

export function formatCalloutAyahs(
  header: string,
  ayahs: FormattableAyah[],
  calloutType?: string,
): string {
  const type = calloutType || "quran";
  let content = `> [!${type}] ${header}\n> `;
  ayahs.forEach((ayah) => {
    content += `${ayah.text} (${ayah.ayah_id}) `;
  });
  content += `\n`;
  return content;
}

export function parseAyahNoteTags(rawTags: string): string[] {
  return rawTags
    .split(",")
    .map((tag) => tag.trim().replace(/^#+/, ""))
    .filter((tag) => Boolean(tag))
    .filter((tag, index, all) => all.indexOf(tag) === index);
}

export function withTagsFrontmatter(content: string, rawTags: string): string {
  const tags = parseAyahNoteTags(rawTags);
  if (tags.length === 0) {
    return content;
  }

  const frontmatterTags = tags.map((tag) => `  - ${tag}`).join("\n");
  return `---\ntags:\n${frontmatterTags}\n---\n${content}`;
}
