/** Reads what we can from an uploaded file: pages (PDF, Word), sheets (spreadsheet), image size (previews). */
import { readZipEntry } from "./zip";

export const MAX_UPLOAD = 25 * 1024 * 1024;

export const downloadTypes: Record<string, { contentType: string; label: string }> = {
  pdf: { contentType: "application/pdf", label: "PDF" },
  docx: { contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", label: "Word" },
  xlsx: { contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", label: "Excel" },
  pptx: { contentType: "application/vnd.openxmlformats-officedocument.presentationml.presentation", label: "PowerPoint" },
  csv: { contentType: "text/csv", label: "CSV" },
  zip: { contentType: "application/zip", label: "ZIP" },
  txt: { contentType: "text/plain; charset=utf-8", label: "Text" },
};
export const previewTypes: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp" };

const latin1 = (b: Uint8Array) => new TextDecoder("latin1").decode(b);

/** Pages in a PDF: the largest /Count of a /Pages tree, else the number of /Page objects. */
export function pdfPages(b: Uint8Array): number | null {
  const t = latin1(b);
  if (!t.startsWith("%PDF")) return null;
  let max = 0;
  for (const m of t.matchAll(/\/Type\s*\/Pages\b[^>]*?\/Count\s+(\d+)|\/Count\s+(\d+)[^>]*?\/Type\s*\/Pages\b/g)) max = Math.max(max, Number(m[1] ?? m[2]));
  if (max) return max;
  const pages = t.match(/\/Type\s*\/Page(?![a-zA-Z])/g)?.length ?? 0;
  return pages || null;
}

/** Sheets in an .xlsx workbook. */
export function xlsxSheets(b: Uint8Array): number | null {
  const wb = readZipEntry(b, "xl/workbook.xml");
  if (!wb) return null;
  const n = new TextDecoder().decode(wb).match(/<(?:\w+:)?sheet\s/g)?.length ?? 0;
  return n || null;
}

/** Pages Word saved in a .docx (docProps/app.xml), if any. */
export function docxPages(b: Uint8Array): number | null {
  const app = readZipEntry(b, "docProps/app.xml");
  const n = app ? Number(/<Pages>(\d+)<\/Pages>/.exec(new TextDecoder().decode(app))?.[1]) : NaN;
  return Number.isInteger(n) && n > 0 ? n : null;
}

export function countFor(ext: string, b: Uint8Array): number | null {
  try {
    if (ext === "pdf") return pdfPages(b);
    if (ext === "xlsx") return xlsxSheets(b);
    if (ext === "docx") return docxPages(b);
  } catch {
    // An unreadable file: the count is typed in instead.
  }
  return null;
}

/** Width and height of a PNG, JPEG or WebP image. */
export function imageSize(b: Uint8Array): { width: number; height: number } | null {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (b.length > 24 && v.getUint32(0) === 0x89504e47) return { width: v.getUint32(16), height: v.getUint32(20) };
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    let p = 2;
    while (p + 9 < b.length) {
      if (b[p] !== 0xff) return null;
      const marker = b[p + 1];
      const len = v.getUint16(p + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { height: v.getUint16(p + 5), width: v.getUint16(p + 7) };
      p += 2 + len;
    }
    return null;
  }
  if (b.length > 30 && latin1(b.subarray(0, 4)) === "RIFF" && latin1(b.subarray(8, 12)) === "WEBP") {
    const kind = latin1(b.subarray(12, 16));
    if (kind === "VP8X") return { width: 1 + (b[24] | (b[25] << 8) | (b[26] << 16)), height: 1 + (b[27] | (b[28] << 8) | (b[29] << 16)) };
    if (kind === "VP8 ") return { width: v.getUint16(26, true) & 0x3fff, height: v.getUint16(28, true) & 0x3fff };
    if (kind === "VP8L") {
      const bits = v.getUint32(21, true);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
  }
  return null;
}
