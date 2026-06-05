import fs from "node:fs/promises";
import pdfParse from "pdf-parse";

const maxChars = 6000;

export async function buildFileContext(files) {
  if (!files.length) return "";

  const entries = await Promise.all(files.map(readFileBrief));
  return entries.filter(Boolean).join("\n\n").slice(0, maxChars);
}

async function readFileBrief(file) {
  try {
    if (file.mime === "application/pdf") {
      const buffer = await fs.readFile(file.path);
      const parsed = await pdfParse(buffer);
      return `PDF: ${file.name}\n${parsed.text.slice(0, 3500)}`;
    }

    if (file.mime?.startsWith("text/")) {
      const text = await fs.readFile(file.path, "utf8");
      return `TEXT: ${file.name}\n${text.slice(0, 2500)}`;
    }

    if (file.mime?.startsWith("image/")) {
      return `IMAGE: ${file.name}\nImage uploaded for visual question context.`;
    }

    return `FILE: ${file.name}\nMIME type: ${file.mime}, size: ${file.size} bytes.`;
  } catch (error) {
    return `FILE: ${file.name}\nCould not read file text: ${error.message}`;
  }
}
