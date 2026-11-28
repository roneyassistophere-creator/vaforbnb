/**
 * Minimal Word (.docx) and Excel (.xlsx) writers for the editable versions
 * of free resources. Plain Office Open XML in a zip; no library needed.
 */
import { makeZip } from "../zip";
import { makeWorkbook } from "./workbook";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const enc = (s: string) => new TextEncoder().encode(s);
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

/* ---- Word ------------------------------------------------------------------------- */

export type Run = { text: string; bold?: boolean; color?: string; size?: number; font?: string; /** Background shading (hex), e.g. a placeholder highlight. */ shade?: string };
export type Block =
  | { k: "p"; runs: Run[]; style?: "Title" | "Subtitle" | "Heading1" | "Heading2" | "Small"; spacingAfter?: number; keepNext?: boolean }
  | { k: "table"; widths: number[]; head: string[]; rows: string[][] }
  /** A shaded box (one-cell table), one paragraph per line, e.g. a message to copy. */
  | { k: "box"; fill: string; lines: Run[][] }
  | { k: "pagebreak" };

const run = (r: Run) => {
  const props = [r.font ? `<w:rFonts w:ascii="${r.font}" w:hAnsi="${r.font}" w:eastAsia="${r.font}" w:cs="${r.font}"/>` : "", r.bold ? "<w:b/>" : "", r.color ? `<w:color w:val="${r.color}"/>` : "", r.size ? `<w:sz w:val="${r.size * 2}"/><w:szCs w:val="${r.size * 2}"/>` : "", r.shade ? `<w:shd w:val="clear" w:color="auto" w:fill="${r.shade}"/>` : ""].join("");
  return `<w:r>${props ? `<w:rPr>${props}</w:rPr>` : ""}<w:t xml:space="preserve">${esc(r.text)}</w:t></w:r>`;
};

const para = (b: Extract<Block, { k: "p" }>) =>
  `<w:p><w:pPr>${b.style ? `<w:pStyle w:val="${b.style}"/>` : ""}${b.keepNext ? "<w:keepNext/>" : ""}${b.spacingAfter !== undefined ? `<w:spacing w:after="${b.spacingAfter}"/>` : ""}</w:pPr>${b.runs.map(run).join("")}</w:p>`;

const cell = (text: string, w: number, head: boolean) =>
  `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${head ? '<w:shd w:val="clear" w:color="auto" w:fill="F7F3EC"/>' : ""}</w:tcPr><w:p><w:pPr><w:spacing w:before="40" w:after="40"/></w:pPr>${text.split(/(☐)/).filter(Boolean).map((t) => run(t === "☐" ? { text: t, font: "Segoe UI Symbol", size: 12 } : { text: t, bold: head })).join("")}</w:p></w:tc>`;

const table = (b: Extract<Block, { k: "table" }>) =>
  `<w:tbl><w:tblPr><w:tblW w:w="${b.widths.reduce((a, c) => a + c, 0)}" w:type="dxa"/><w:tblBorders>${["top", "left", "bottom", "right", "insideH", "insideV"].map((s) => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="D6D0C5"/>`).join("")}</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${b.widths.map((w) => `<w:gridCol w:w="${w}"/>`).join("")}</w:tblGrid><w:tr><w:trPr><w:tblHeader/></w:trPr>${b.head.map((h, i) => cell(h, b.widths[i], true)).join("")}</w:tr>${b.rows.map((r) => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${r.map((c, i) => cell(c, b.widths[i], false)).join("")}</w:tr>`).join("")}</w:tbl><w:p/>`;

const box = (b: Extract<Block, { k: "box" }>, cw = 9864) =>
  `<w:tbl><w:tblPr><w:tblW w:w="${cw}" w:type="dxa"/><w:tblBorders>${["top", "left", "bottom", "right"].map((s) => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="ECE7DE"/>`).join("")}</w:tblBorders><w:tblCellMar><w:top w:w="120" w:type="dxa"/><w:left w:w="160" w:type="dxa"/><w:bottom w:w="120" w:type="dxa"/><w:right w:w="160" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="${cw}"/></w:tblGrid><w:tr><w:tc><w:tcPr><w:tcW w:w="${cw}" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="${b.fill}"/></w:tcPr>${b.lines.map((l) => `<w:p><w:pPr><w:spacing w:after="0"/></w:pPr>${l.map(run).join("")}</w:p>`).join("")}</w:tc></w:tr></w:tbl><w:p/>`;

/** Page sizes in twips, with margins; `cw` is the content width. */
const pages = {
  A4: { w: 11906, h: 16838, top: 1134, side: 1021, bottom: 1021, cw: 9864 },
  A5: { w: 8391, h: 11906, top: 794, side: 737, bottom: 850, cw: 6917 },
};

/** `header: null` leaves out the VA for BnB header (e.g. a guest-facing booklet the host prints). */
export function makeDocx(o: { title: string; header: string | null; footer: string; blocks: Block[]; accent: string; page?: keyof typeof pages }): Uint8Array {
  const pg = pages[o.page ?? "A4"];
  const body = o.blocks.map((b) => (b.k === "p" ? para(b) : b.k === "box" ? box(b, pg.cw) : b.k === "pagebreak" ? '<w:p><w:r><w:br w:type="page"/></w:r></w:p>' : table(b))).join("");
  const document = `${XML}<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>${body}<w:sectPr>${o.header !== null ? '<w:headerReference w:type="default" r:id="rIdHeader"/>' : ""}<w:footerReference w:type="default" r:id="rIdFooter"/><w:pgSz w:w="${pg.w}" w:h="${pg.h}"/><w:pgMar w:top="${pg.top}" w:right="${pg.side}" w:bottom="${pg.bottom}" w:left="${pg.side}" w:header="510" w:footer="454" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const hf = (tag: "hdr" | "ftr", inner: string) => `${XML}<w:${tag} xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">${inner}</w:${tag}>`;
  const header = hf("hdr", `<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="4" w:color="E8E3DA"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="${pg.cw}"/></w:tabs></w:pPr>${run({ text: "VA for BnB", bold: true, size: 12 })}${run({ text: "●", color: "F0595A", size: 8 })}<w:r><w:tab/></w:r>${run({ text: o.header ?? "", bold: true, color: o.accent, size: 8 })}</w:p>`);
  const footer = hf("ftr", `<w:p>${run({ text: o.footer, color: "5F6B75", size: 7 })}</w:p>`);
  const styles = `${XML}<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Arial"/><w:sz w:val="20"/><w:szCs w:val="20"/><w:color w:val="14212B"/><w:lang w:val="en-GB"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="60" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="80"/></w:pPr><w:rPr><w:b/><w:sz w:val="44"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Subtitle"><w:name w:val="Subtitle"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="200"/></w:pPr><w:rPr><w:color w:val="46525C"/><w:sz w:val="22"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="80"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="${o.accent}"/><w:sz w:val="26"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="120" w:after="40"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="20"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Small"><w:name w:val="Small"/><w:basedOn w:val="Normal"/><w:rPr><w:color w:val="5F6B75"/><w:sz w:val="16"/></w:rPr></w:style></w:styles>`;
  const now = "2026-01-01T00:00:00Z";
  return makeZip([
    { name: "[Content_Types].xml", data: enc(`${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>`) },
    { name: "_rels/.rels", data: enc(`${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>`) },
    { name: "word/_rels/document.xml.rels", data: enc(`${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdHeader" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/><Relationship Id="rIdFooter" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>`) },
    { name: "word/document.xml", data: enc(document) },
    { name: "word/styles.xml", data: enc(styles) },
    { name: "word/header1.xml", data: enc(header) },
    { name: "word/footer1.xml", data: enc(footer) },
    { name: "docProps/core.xml", data: enc(`${XML}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${esc(o.title)}</dc:title><dc:creator>VA for BnB</dc:creator><dc:language>en-GB</dc:language><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created></cp:coreProperties>`) },
    { name: "docProps/app.xml", data: enc(`${XML}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>VA for BnB</Application></Properties>`) },
  ]);
}

/* ---- Excel --------------------------------------------------------------------------- */

/** One sheet: a bold, frozen header row with a filter, set column widths, and optional Y/N lists. */
export function makeXlsx(o: { sheet: string; head: string[]; rows: string[][]; widths: number[]; ynColumns?: number[] }): Uint8Array {
  return makeWorkbook([{ name: o.sheet, rows: [o.head, ...o.rows], widths: o.widths, header: true, lists: (o.ynColumns ?? []).map((col) => ({ col, values: ["Y", "N"] })) }]);
}
