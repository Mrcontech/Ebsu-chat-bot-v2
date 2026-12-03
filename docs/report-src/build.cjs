#!/usr/bin/env node
/*
 * Builds docs/project-report.docx from the Markdown files in docs/report-src/content/.
 *
 *   cd docs/report-src && npm install     (first time only: installs the docx library)
 *   npm run build                         (or: node docs/report-src/build.cjs from the repository root)
 *
 * Sections, tables, figures and equations are numbered automatically, so chapters can be
 * moved or reordered without renumbering by hand. The source format is described in README.md.
 *
 * If LibreOffice is installed, the build also fills in the table of contents, list of tables and
 * list of figures (with page numbers) so they show even in programs that do not update fields.
 * Word still offers to update them when the file is opened. Use --no-toc-cache to skip this.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

let docx;
let JSZip;
try {
  docx = require("docx");
  JSZip = require("jszip");
} catch {
  console.error('The "docx" package is missing. Run: cd docs/report-src && npm install');
  process.exit(1);
}

const {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  ImageRun,
  LevelFormat,
  LineRuleType,
  Math: OMath,
  NumberFormat,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  Tab,
  Table,
  TableCell,
  TableOfContents,
  TableRow,
  TabStopType,
  TextRun,
  VerticalAlign,
  WidthType,
} = docx;

const SRC = __dirname;
const ROOT = path.resolve(SRC, "..", "..");
const CONTENT = path.join(SRC, "content");
const CACHE = path.join(SRC, ".cache");
const outArg = process.argv.indexOf("--out");
const OUT = outArg > 0 ? path.resolve(process.argv[outArg + 1]) : path.join(ROOT, "docs", "project-report.docx");

const FONT = "Times New Roman";
const MONO = "Courier New";
const AUTO = LineRuleType.AUTO;
const PAGE = { width: 11906, height: 16838, top: 1440, right: 1440, bottom: 1440, left: 2160 };
const TEXT_W = PAGE.width - PAGE.left - PAGE.right; // 8306 twips
const TEXT_W_PX = (TEXT_W / 1440) * 96;
const HEAD_FILL = "F3E4DC";
const CELL_BORDER = "8A8178";
const CODE_FILL = "F6F3EE";
const NUMBER_WORDS = ["ZERO", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE", "TEN"];
const titleCase = (w) => w.charAt(0) + w.slice(1).toLowerCase();

const TITLE = "Design and Implementation of a Web-Based AI-Powered Chatbot for Student Enquiry Services in Ebonyi State University, Abakaliki";

// ---------------------------------------------------------------- parsing

function parseAttrs(raw) {
  const attrs = {};
  if (!raw) return attrs;
  for (const part of raw.trim().split(/\s+/)) {
    if (part.startsWith("#")) attrs.id = part.slice(1);
    else if (part.includes("=")) {
      const [k, v] = part.split("=");
      attrs[k] = v;
    } else attrs[part] = true;
  }
  return attrs;
}

const BLOCK_START = /^(#{1,4}\s|```|:::|\{\{|!\[|Table:\s|\d+\.\s|-\s|\|)/;

function parseMarkdown(text, file) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.trim().startsWith("<!--")) {
      while (i < lines.length && !lines[i].includes("-->")) i++;
      i++;
      continue;
    }
    if (line.startsWith("```")) {
      const attrs = parseAttrs(line.slice(3).replace(/[{}]/g, ""));
      const code = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++;
      blocks.push({ type: "code", lines: code, attrs });
      continue;
    }
    let m;
    if ((m = line.match(/^:::\s*(\w[\w-]*)\s*$/))) {
      blocks.push({ type: "div", name: m[1] });
      i++;
      continue;
    }
    if (/^:::\s*$/.test(line)) {
      blocks.push({ type: "div", name: null });
      i++;
      continue;
    }
    if ((m = line.match(/^(#{1,4})\s+(.*?)\s*(?:\{([^}]*)\})?\s*$/))) {
      blocks.push({ type: "heading", level: m[1].length, text: m[2], attrs: parseAttrs(m[3]) });
      i++;
      continue;
    }
    if ((m = line.match(/^\{\{\s*(.+?)\s*\}\}\s*$/))) {
      const [name, ...rest] = m[1].split(/\s+/);
      blocks.push({ type: "directive", name, args: rest, attrs: parseAttrs(rest.join(" ")) });
      i++;
      continue;
    }
    if ((m = line.match(/^!\[(.*)\]\((.+?)\)\s*(?:\{([^}]*)\})?\s*$/))) {
      blocks.push({ type: "figure", caption: m[1], src: m[2], attrs: parseAttrs(m[3]) });
      i++;
      continue;
    }
    if ((m = line.match(/^Table:\s*(.*?)\s*(?:\{([^}]*)\})?\s*$/))) {
      const attrs = parseAttrs(m[2]);
      i++;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const raw = lines[i].trim();
        i++;
        if (/^\|[\s:|-]+\|$/.test(raw)) continue; // separator row
        rows.push(splitRow(raw));
      }
      if (!rows.length) throw new Error(`${file}: table "${m[1]}" has no rows`);
      blocks.push({ type: "table", caption: m[1], attrs, header: rows[0], rows: rows.slice(1) });
      continue;
    }
    if ((m = line.match(/^(\d+\.|-)\s+/))) {
      const ordered = m[1] !== "-";
      const items = [];
      while (i < lines.length) {
        const l = lines[i];
        const im = l.match(/^(\d+\.|-)\s+(.*)$/);
        if (im && (im[1] !== "-") === ordered) {
          items.push(im[2]);
          i++;
        } else if (/^\s{2,}\S/.test(l) && items.length) {
          items[items.length - 1] += " " + l.trim();
          i++;
        } else if (!l.trim() && items.length) {
          // Blank lines between items (a "loose" list) do not end the list, so numbering continues.
          let j = i;
          while (j < lines.length && !lines[j].trim()) j++;
          const next = j < lines.length && lines[j].match(/^(\d+\.|-)\s+/);
          if (next && (next[1] !== "-") === ordered) i = j;
          else break;
        } else break;
      }
      blocks.push({ type: "list", ordered, items });
      continue;
    }
    const para = [line.trim()];
    i++;
    while (i < lines.length && lines[i].trim() && !BLOCK_START.test(lines[i])) para.push(lines[i++].trim());
    blocks.push({ type: "para", text: para.join(" ") });
  }
  return blocks;
}

function splitRow(raw) {
  const cells = [];
  let cur = "";
  let code = false;
  for (let k = 1; k < raw.length - 1; k++) {
    const ch = raw[k];
    if (ch === "\\" && raw[k + 1] === "|") {
      cur += "|";
      k++;
    } else if (ch === "`") {
      code = !code;
      cur += ch;
    } else if (ch === "|" && !code) {
      cells.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  cells.push(cur.trim());
  return cells;
}

// ---------------------------------------------------------------- numbering (first pass)

function number(blocks) {
  const labels = new Map();
  let chapter = 0;
  let prefix = null;
  let s2 = 0;
  let s3 = 0;
  let tables = 0;
  let figures = 0;
  let equations = 0;
  const reset = () => {
    s2 = s3 = tables = figures = equations = 0;
  };
  const label = (id, text) => {
    if (!id) return;
    if (labels.has(id)) throw new Error(`Duplicate label ${id}`);
    labels.set(id, text);
  };
  for (const b of blocks) {
    if (b.type === "heading" && b.level === 1) {
      let m;
      if ((m = b.text.match(/^CHAPTER\s+(\w+)\s*\|\s*(.+)$/i))) {
        chapter++;
        if (NUMBER_WORDS[chapter] !== m[1].toUpperCase()) throw new Error(`Chapter "${b.text}" should be CHAPTER ${NUMBER_WORDS[chapter]}`);
        b.kind = "chapter";
        b.word = m[1].toUpperCase();
        b.title = m[2].trim();
        prefix = String(chapter);
        reset();
        label(b.attrs.id, `Chapter ${titleCase(b.word)}`);
      } else if ((m = b.text.match(/^APPENDIX\s+([A-Z])\s*\|\s*(.+)$/i))) {
        b.kind = "appendix";
        b.letter = m[1].toUpperCase();
        b.title = m[2].trim();
        prefix = b.letter;
        reset();
        label(b.attrs.id, `Appendix ${b.letter}`);
      } else {
        b.kind = "matter";
        b.title = b.text;
        prefix = null;
        reset();
      }
    } else if (b.type === "heading" && b.level === 2) {
      if (!b.attrs["-"] && prefix) {
        s2++;
        s3 = 0;
        b.number = `${prefix}.${s2}`;
        label(b.attrs.id, `Section ${b.number}`);
      }
    } else if (b.type === "heading" && b.level === 3) {
      if (!b.attrs["-"] && prefix) {
        s3++;
        b.number = `${prefix}.${s2}.${s3}`;
        label(b.attrs.id, `Section ${b.number}`);
      }
    } else if (b.type === "table") {
      tables++;
      b.number = `${prefix}.${tables}`;
      label(b.attrs.id, `Table ${b.number}`);
    } else if (b.type === "figure") {
      figures++;
      b.number = `${prefix}.${figures}`;
      label(b.attrs.id, `Figure ${b.number}`);
    } else if (b.type === "directive" && b.name === "eq") {
      equations++;
      b.number = `${prefix}.${equations}`;
      label(b.attrs.id || `eq:${b.args[0]}`, `Equation ${b.number}`);
    }
  }
  return labels;
}

// ---------------------------------------------------------------- inline text

let LABELS = new Map();

function resolveRefs(text) {
  return text.replace(/@((?:fig|tab|sec|ch|eq|app):[\w-]+)/g, (m, id) => {
    if (!LABELS.has(id)) throw new Error(`Unknown reference ${m}`);
    return LABELS.get(id);
  });
}

const INLINE = /(\*\*(.+?)\*\*|\*([^*\s][^*]*?)\*|`([^`]+)`|\[TO FILL[^\]]*\])/g;

function inline(text, base = {}) {
  const runs = [];
  const src = resolveRefs(text);
  const style = (extra) => ({ font: FONT, ...base, ...extra });
  const re = new RegExp(INLINE.source, "g"); // a fresh regex: inline() is recursive
  let last = 0;
  let m;
  while ((m = re.exec(src))) {
    if (m.index > last) runs.push(new TextRun({ text: src.slice(last, m.index), ...style({}) }));
    if (m[2] !== undefined) runs.push(...inline(m[2], { ...base, bold: true }));
    else if (m[3] !== undefined) runs.push(...inline(m[3], { ...base, italics: true }));
    else if (m[4] !== undefined) runs.push(new TextRun({ text: m[4], ...style({ font: MONO, size: base.size ? base.size - 2 : 22 }) }));
    else runs.push(new TextRun({ text: m[1], ...style({ highlight: "yellow" }) }));
    last = re.lastIndex;
  }
  if (last < src.length) runs.push(new TextRun({ text: src.slice(last), ...style({}) }));
  return runs;
}

// ---------------------------------------------------------------- block renderers

const body = (text, opts = {}) =>
  new Paragraph({ alignment: AlignmentType.JUSTIFIED, ...opts, children: inline(text, opts.run || {}) });

const TC_TITLES = new Set();
function tcRun(text, level = 1) {
  TC_TITLES.add(text);
  return new TextRun({ text: `@@TC${level}:${text}@@` });
}

function chapterHeading(b) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    pageBreakBefore: true,
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 360 },
    children: [new TextRun(`CHAPTER ${b.word}`), new TextRun({ break: 1, text: b.title }), tcRun(`CHAPTER ${b.word}: ${b.title}`)],
  });
}

function matterHeading(title, { pageBreak = true, toc = true, size = 24 } = {}) {
  const children = [new TextRun({ text: title, size })];
  if (toc) children.push(tcRun(title));
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    pageBreakBefore: pageBreak,
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 240 },
    children,
  });
}

function sectionHeading(b) {
  const text = b.number ? `${b.number} ${b.text}` : b.text;
  return new Paragraph({
    heading: b.level === 2 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3,
    keepNext: true,
    children: inline(text),
  });
}

function minorHeading(b) {
  return new Paragraph({ keepNext: true, spacing: { before: 160, after: 60 }, children: inline(b.text, { bold: true }) });
}

let listInstance = 0;
function list(b, extra = {}) {
  listInstance++;
  return b.items.map(
    (item) =>
      new Paragraph({
        style: "ListParagraph",
        alignment: AlignmentType.JUSTIFIED,
        numbering: { reference: b.ordered ? "numbers" : "bullets", level: 0, instance: b.ordered ? listInstance : 0 },
        ...extra,
        children: inline(item),
      }),
  );
}

function cellParagraphs(text, opts) {
  return text.split(/<br\s*\/?>/i).map(
    (part) =>
      new Paragraph({
        spacing: { before: 0, after: 0, line: 252, lineRule: AUTO },
        keepNext: opts.keepNext,
        alignment: opts.align || AlignmentType.LEFT,
        children: inline(part, { size: opts.size, bold: opts.bold }),
      }),
  );
}

// Rough advance widths of Times New Roman characters in ems (inline code is Courier New, one point
// smaller), used to estimate how wide a table column needs to be.
function textEms(text, bold, points) {
  let ems = 0;
  text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\*/g, "")
    .split("`")
    .forEach((part, i) => {
      if (i % 2) return (ems += part.length * 0.6 * ((points - 1) / points));
      for (const ch of part) {
        if (/[A-Z]/.test(ch)) ems += "IJ".includes(ch) ? 0.37 : "MW".includes(ch) ? 0.92 : 0.7;
        else if (/[a-z]/.test(ch)) ems += "ijlt".includes(ch) ? 0.28 : "fr".includes(ch) ? 0.34 : "mw".includes(ch) ? 0.76 : 0.5;
        else if (/[0-9]/.test(ch)) ems += 0.5;
        else if (ch === " ") ems += 0.25;
        else if (".,:;'!|".includes(ch)) ems += 0.28;
        else ems += 0.45;
      }
    });
  return bold ? ems * 1.08 : ems;
}

// What each column needs, in twips: "min" fits its longest word (a line can also break after "/" or
// "-", as in web addresses) and "max" fits its longest cell on one line.
function columnNeeds(b, points) {
  const twips = (ems) => ems * points * 20;
  const pad = 280; // the cell margins (2 x 100 twips) and a little slack
  const min = [];
  const max = [];
  b.header.forEach((_, k) => {
    let word = 0;
    let line = 0;
    [b.header, ...b.rows].forEach((r, i) => {
      for (const part of (r[k] || "").split(/<br\s*\/?>/i)) {
        line = Math.max(line, textEms(part, i === 0, points));
        for (const w of part.split(/\s+/).flatMap((x) => x.split(/(?<=[/-])/))) word = Math.max(word, textEms(w, i === 0, points));
      }
    });
    min.push(twips(word) + pad);
    max.push(twips(line) + pad);
  });
  return { min, max };
}

const sumOf = (a) => a.reduce((x, y) => x + y, 0);

// Without explicit widths, columns are sized the way a web browser lays out an automatic table: each
// column gets at least the width of its longest word, so no word is broken in the middle, and the rest
// of the line is shared in proportion to how much more each column needs to show its longest cell on
// one line.
function autoWidths({ min, max }) {
  if (sumOf(max) <= TEXT_W) return max;
  if (sumOf(min) <= TEXT_W) {
    const f = (TEXT_W - sumOf(min)) / (sumOf(max) - sumOf(min));
    return min.map((m, k) => m + (max[k] - m) * f);
  }
  return min;
}

function table(b) {
  const n = b.header.length;
  const points = Number(b.attrs.size || 10);
  const needs = columnNeeds(b, points);
  const weights = b.attrs.widths ? b.attrs.widths.split(",").map(Number) : autoWidths(needs);
  if (weights.length !== n) throw new Error(`Table "${b.caption}": ${n} columns but ${weights.length} widths`);
  const total = sumOf(weights);
  const widths = weights.map((w) => Math.floor((TEXT_W * w) / total));
  // A column too narrow for its longest word (for example a header such as "Requirements") is widened,
  // and the widest column gives up the difference.
  for (let k = 0; k < n; k++) {
    const short = Math.ceil(needs.min[k]) - widths[k];
    const widest = widths.indexOf(Math.max(...widths));
    if (short > 0 && widest !== k && widths[widest] - short >= needs.min[widest]) {
      widths[k] += short;
      widths[widest] -= short;
    }
  }
  widths[n - 1] += TEXT_W - sumOf(widths);
  const size = Math.round(Number(b.attrs.size || 10) * 2);
  const aligns = (b.attrs.align || "").split(",");
  const alignOf = (k) => ({ c: AlignmentType.CENTER, r: AlignmentType.RIGHT }[aligns[k]] || AlignmentType.LEFT);
  const border = { style: BorderStyle.SINGLE, size: 4, color: CELL_BORDER };
  // A short table is kept on one page: every row is kept with the next.
  const together = b.rows.length <= 8;
  const cell = (text, k, header, last) =>
    new TableCell({
      width: { size: widths[k], type: WidthType.DXA },
      borders: { top: border, bottom: border, left: border, right: border },
      shading: header ? { fill: HEAD_FILL, type: ShadingType.CLEAR, color: "auto" } : undefined,
      margins: { top: 60, bottom: 60, left: 100, right: 100 },
      verticalAlign: VerticalAlign.TOP,
      children: cellParagraphs(text, { size, bold: header, align: header ? AlignmentType.LEFT : alignOf(k), keepNext: together && !last }),
    });
  const rows = [
    new TableRow({ tableHeader: true, cantSplit: true, children: b.header.map((t, k) => cell(t, k, true)) }),
    ...b.rows.map((r, i) => {
      if (r.length !== n) throw new Error(`Table "${b.caption}": row "${r[0]}" has ${r.length} cells, expected ${n}`);
      return new TableRow({ cantSplit: true, children: r.map((t, k) => cell(t, k, false, i === b.rows.length - 1)) });
    }),
  ];
  return [
    new Paragraph({ style: "TableCaption", keepNext: true, children: inline(`Table ${b.number}: ${b.caption}`) }),
    new Table({ width: { size: TEXT_W, type: WidthType.DXA }, columnWidths: widths, rows }),
    new Paragraph({ spacing: { before: 0, after: 120, line: 240, lineRule: AUTO }, children: [] }),
  ];
}

// Screenshots are stored as PNG in docs/screenshots; they are converted to JPEG for the report
// (with Python's Pillow, if present) so the .docx stays small.
function prepareImage(rel) {
  const file = path.join(ROOT, rel);
  if (!fs.existsSync(file)) throw new Error(`Missing image ${rel}`);
  if (!/screenshots\/.*\.png$/i.test(rel)) return file;
  fs.mkdirSync(CACHE, { recursive: true });
  const out = path.join(CACHE, path.basename(rel).replace(/\.png$/i, ".jpg"));
  if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(file).mtimeMs) return out;
  try {
    execFileSync("python3", ["-I", "-c", "import sys\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert('RGB')\nif im.width>1600: im=im.resize((1600, round(im.height*1600/im.width)), Image.LANCZOS)\nim.save(sys.argv[2], 'JPEG', quality=82, optimize=True)", file, out], { stdio: "ignore" });
    return out;
  } catch {
    return file;
  }
}

function imageSize(buf) {
  if (buf[0] === 0x89 && buf.toString("ascii", 1, 4) === "PNG") return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20), type: "png" };
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) {
      i++;
      continue;
    }
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7), type: "jpg" };
    }
    i += 2 + len;
  }
  throw new Error("Unknown image format");
}

function figure(b) {
  const file = prepareImage(b.src);
  const data = fs.readFileSync(file);
  const { w, h, type } = imageSize(data);
  let width = (TEXT_W_PX * Number(b.attrs.width || 100)) / 100;
  let height = (width * h) / w;
  const maxH = Number(b.attrs.maxh || 8.3) * 96;
  if (height > maxH) {
    width = (width * maxH) / height;
    height = maxH;
  }
  const caption = `Figure ${b.number}: ${b.caption}`;
  return [
    new Paragraph({
      keepNext: true,
      alignment: AlignmentType.CENTER,
      spacing: { before: 120, after: 60, line: 240, lineRule: AUTO },
      children: [
        new ImageRun({
          type,
          data,
          transformation: { width: Math.round(width), height: Math.round(height) },
          altText: { title: caption, description: caption, name: path.basename(b.src) },
        }),
      ],
    }),
    new Paragraph({ style: "FigureCaption", children: inline(caption) }),
  ];
}

function code(lines, { size = 17 } = {}) {
  return lines.map(
    (l, k) =>
      new Paragraph({
        keepLines: true,
        keepNext: k < lines.length - 1 && lines.length <= 30,
        shading: { type: ShadingType.CLEAR, fill: CODE_FILL, color: "auto" },
        spacing: { before: k === 0 ? 120 : 0, after: k === lines.length - 1 ? 160 : 0, line: 240, lineRule: AUTO },
        indent: { left: 120, right: 120 },
        children: [new TextRun({ text: l.length ? l : " ", font: MONO, size })],
      }),
  );
}

// ---------------------------------------------------------------- equations

const EQUATIONS = require("./equations.cjs")(docx);

function equation(b) {
  const name = b.args[0];
  if (!EQUATIONS[name]) throw new Error(`Unknown equation ${name}`);
  return new Paragraph({
    keepLines: true,
    spacing: { before: 120, after: 120, line: 276, lineRule: AUTO },
    tabStops: [
      { type: TabStopType.CENTER, position: Math.round(TEXT_W / 2) },
      { type: TabStopType.RIGHT, position: TEXT_W },
    ],
    children: [new TextRun({ children: [new Tab()] }), new OMath({ children: EQUATIONS[name]() }), new TextRun({ children: [new Tab(), `(${b.number})`], font: FONT })],
  });
}

// ---------------------------------------------------------------- directives

function directive(b) {
  if (b.name === "eq") return [equation(b)];
  if (b.name === "code") {
    // {{code path}} inlines a whole source file; {{code path lines=10-20}} inlines an extract,
    // so the code in the report is always the code in the repository.
    const file = path.join(ROOT, b.args[0]);
    let lines = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n");
    if (b.attrs.lines) {
      const [from, to] = b.attrs.lines.split("-").map(Number);
      if (!(from >= 1 && to >= from && to <= lines.length)) throw new Error(`{{code ${b.args[0]}}}: bad line range ${b.attrs.lines}`);
      lines = lines.slice(from - 1, to);
      const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
      lines = lines.map((l) => l.slice(indent));
    }
    return code(lines.map((l) => l.replace(/\t/g, "  ")), { size: Math.round(Number(b.attrs.size || 7.5) * 2) });
  }
  if (b.name === "pagebreak") return [new Paragraph({ pageBreakBefore: true, children: [] })];
  throw new Error(`Unknown directive {{${b.name}}}`);
}

// ---------------------------------------------------------------- front matter

const front = require("./front.cjs");

// ---------------------------------------------------------------- assembling the document

function render(blocks) {
  const out = [];
  let div = null;
  for (const [i, b] of blocks.entries()) {
    if (b.type === "div") {
      div = b.name;
      continue;
    }
    switch (b.type) {
      case "heading":
        if (b.level === 1) {
          if (b.kind === "chapter") out.push(chapterHeading(b));
          else if (b.kind === "appendix") out.push(matterHeading(`APPENDIX ${b.letter}: ${b.title}`, { size: 28 }));
          else out.push(matterHeading(b.title, { size: 28 }));
        } else if (b.level === 4) out.push(minorHeading(b));
        else out.push(sectionHeading(b));
        break;
      case "para":
        if (div === "references") out.push(new Paragraph({ style: "Reference", children: inline(b.text) }));
        else if (div === "center") out.push(body(b.text, { alignment: AlignmentType.CENTER }));
        else if (div === "note") out.push(body(b.text, { indent: { left: 360, right: 360 }, spacing: { line: 276, lineRule: AUTO, after: 160 } }));
        else out.push(body(b.text));
        break;
      case "list":
        out.push(...list(b));
        break;
      case "table": {
        const items = table(b);
        // A new chapter starts on a fresh page, so the space after a table is not needed before one.
        // If the table filled its page, that empty paragraph would make a blank page of its own.
        const next = blocks.slice(i + 1).find((x) => x.type !== "div");
        if (next && next.type === "heading" && next.level === 1) items.pop();
        out.push(...items);
        break;
      }
      case "figure":
        out.push(...figure(b));
        break;
      case "code":
        out.push(...code(b.lines));
        break;
      case "directive":
        out.push(...directive(b));
        break;
      default:
        throw new Error(`Unknown block ${b.type}`);
    }
  }
  return out;
}

function footer() {
  return new Footer({
    children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 22 })] })],
  });
}

const tocStyle = (id, name, extra) => ({
  id,
  name,
  basedOn: "Normal",
  next: "Normal",
  run: { font: FONT, size: 24, ...(extra.run || {}) },
  paragraph: {
    spacing: { before: 0, after: 60, line: 276, lineRule: AUTO, ...(extra.spacing || {}) },
    indent: { right: 560, ...(extra.indent || {}) },
    tabStops: [{ type: TabStopType.RIGHT, position: TEXT_W, leader: "dot" }],
  },
});

function buildDocument(abstractText, bodyChildren) {
  const page = {
    size: { width: PAGE.width, height: PAGE.height },
    margin: { top: PAGE.top, right: PAGE.right, bottom: PAGE.bottom, left: PAGE.left, header: 708, footer: 708 },
  };
  const ctx = { docx, inline, matterHeading, TEXT_W, FONT, AUTO, TITLE };
  return new Document({
    creator: "EBSU Enquiry Bot project",
    title: TITLE,
    description: "B.Sc. Computer Science project report",
    features: { updateFields: true },
    styles: {
      default: {
        document: { run: { font: FONT, size: 24 }, paragraph: { spacing: { after: 120, line: 480, lineRule: AUTO } } },
      },
      paragraphStyles: [
        {
          id: "Heading1",
          name: "Heading 1",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { font: FONT, size: 28, bold: true, allCaps: true, color: "000000" },
          paragraph: { spacing: { before: 0, after: 360, line: 360, lineRule: AUTO }, outlineLevel: 0, keepNext: true },
        },
        {
          id: "Heading2",
          name: "Heading 2",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { font: FONT, size: 24, bold: true, color: "000000" },
          paragraph: { spacing: { before: 240, after: 120, line: 360, lineRule: AUTO }, outlineLevel: 1, keepNext: true },
        },
        {
          id: "Heading3",
          name: "Heading 3",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { font: FONT, size: 24, bold: true, italics: true, color: "000000" },
          paragraph: { spacing: { before: 200, after: 100, line: 360, lineRule: AUTO }, outlineLevel: 2, keepNext: true },
        },
        { id: "ListParagraph", name: "List Paragraph", basedOn: "Normal", quickFormat: true, run: { font: FONT } },
        {
          id: "FigureCaption",
          name: "FigureCaption",
          basedOn: "Normal",
          next: "Normal",
          run: { font: FONT, size: 22, italics: true },
          paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 60, after: 240, line: 276, lineRule: AUTO } },
        },
        {
          id: "TableCaption",
          name: "TableCaption",
          basedOn: "Normal",
          next: "Normal",
          run: { font: FONT, size: 22, bold: true },
          paragraph: { alignment: AlignmentType.LEFT, keepNext: true, spacing: { before: 240, after: 80, line: 276, lineRule: AUTO } },
        },
        {
          id: "Reference",
          name: "Reference",
          basedOn: "Normal",
          run: { font: FONT, size: 24 },
          paragraph: { alignment: AlignmentType.LEFT, spacing: { after: 200, line: 276, lineRule: AUTO }, indent: { left: 720, hanging: 720 } },
        },
        tocStyle("TOC1", "toc 1", { run: { bold: true }, spacing: { before: 120 } }),
        tocStyle("TOC2", "toc 2", { indent: { left: 360 } }),
        tocStyle("TOC3", "toc 3", { indent: { left: 720 } }),
        tocStyle("TOC4", "toc 4", { indent: { left: 1080, hanging: 1080 } }),
      ],
    },
    numbering: {
      config: [
        {
          reference: "bullets",
          levels: [{ level: 0, format: LevelFormat.BULLET, text: "●", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } }, run: { font: FONT, size: 18 } } }],
        },
        {
          reference: "numbers",
          levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }],
        },
      ],
    },
    sections: [
      { properties: { page }, children: front.titlePage(ctx) },
      {
        properties: { page: { ...page, pageNumbers: { start: 1, formatType: NumberFormat.LOWER_ROMAN } } },
        footers: { default: footer() },
        children: front.preliminaries(ctx, abstractText, { TableOfContents }),
      },
      {
        properties: { page: { ...page, pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL } } },
        footers: { default: footer() },
        children: bodyChildren,
      },
    ],
  });
}

// ---------------------------------------------------------------- post-processing

const TOC_FIELDS = {
  "Table of Content": 'TOC \\o "2-3" \\f \\h \\z',
  "List of Tables": 'TOC \\h \\z \\t "TableCaption,4"',
  "List of Figures": 'TOC \\h \\z \\t "FigureCaption,4"',
};

const escapeXml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function postProcess(buffer, cache) {
  const zip = await JSZip.loadAsync(buffer);
  let xml = await zip.file("word/document.xml").async("string");

  // TC fields put the chapter titles in the table of contents on one line ("CHAPTER ONE: INTRODUCTION")
  // while the chapter page keeps the title on two lines.
  let tc = 0;
  xml = xml.replace(/<w:r>(?:<w:rPr>(?:(?!<\/w:rPr>).)*<\/w:rPr>)?<w:t xml:space="preserve">@@TC(\d):([^@]*)@@<\/w:t><\/w:r>/g, (m, level, text) => {
    tc++;
    return `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> TC "${text}" \\l ${level} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;
  });
  if (xml.includes("@@TC")) throw new Error("A table-of-contents marker was not converted");

  // An n-ary sum must have both <m:sub> and <m:sup>; docx leaves out the empty <m:sup>, which
  // LibreOffice then cannot read.
  xml = xml.replace(/(<\/m:sub>)(<m:e>)/g, "$1<m:sup/>$2");
  // docx writes <w:highlightCs>, which is not in the Word schema.
  xml = xml.replace(/<w:highlightCs [^>]*\/>/g, "");

  for (const [alias, instruction] of Object.entries(TOC_FIELDS)) {
    const re = new RegExp(`(<w:alias w:val="${alias}"/>[\\s\\S]*?<w:instrText xml:space="preserve">)[^<]*(</w:instrText><w:fldChar w:fldCharType="separate"/></w:r></w:p>)`);
    if (!re.test(xml)) throw new Error(`Could not find the ${alias} field`);
    xml = xml.replace(re, (m, a, b) => a + escapeXml(instruction) + b);
    const entries = cache && (alias === "Table of Content" ? contentsEntries(cache[alias]) : cache[alias]);
    if (entries && entries.length) {
      // Fill the field's current result so the list shows before the fields are updated.
      const style = alias === "Table of Content" ? null : "TOC4";
      const paras = entries
        .map((e) => {
          const st = style || `TOC${e.level}`;
          return `<w:p><w:pPr><w:pStyle w:val="${st}"/></w:pPr><w:r><w:t xml:space="preserve">${escapeXml(e.text)}</w:t></w:r><w:r><w:tab/></w:r><w:r><w:t>${escapeXml(e.page)}</w:t></w:r></w:p>`;
        })
        .join("");
      const fill = new RegExp(`(<w:alias w:val="${alias}"/>[\\s\\S]*?<w:fldChar w:fldCharType="separate"/></w:r></w:p>)(<w:p><w:r><w:fldChar w:fldCharType="end"/>)`);
      xml = xml.replace(fill, (m, a, b) => a + paras + b);
    }
  }
  zip.file("word/document.xml", xml);
  // Folder entries are not part of a Word file, and some cloud services refuse files that have them.
  for (const name of Object.keys(zip.files)) if (zip.files[name].dir) delete zip.files[name];
  return { buffer: await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }), tc };
}

// topdf.py builds LibreOffice's contents list from the Heading 2 and Heading 3 paragraphs and the TC
// fields. As a safeguard, the TC titles are kept at level 1 and any repeat is dropped. Word builds the
// field itself.
function contentsEntries(entries) {
  const seen = new Set();
  const out = [];
  for (const e of entries || []) {
    const key = `${e.text}|${e.page}`;
    if (TC_TITLES.has(e.text)) {
      if (!seen.has(key)) out.push({ ...e, level: 1 });
      seen.add(key);
    } else if (e.level >= 2) out.push(e);
  }
  return out;
}

// LibreOffice computes the page numbers; they are read back and written into the fields' results.
function readIndexes(docxPath) {
  const script = path.join(SRC, "topdf.py");
  try {
    const json = execFileSync("python3", [script, docxPath, "--entries"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 240000 });
    return JSON.parse(json.trim().split("\n").pop());
  } catch (error) {
    console.warn("LibreOffice not available; the table of contents will appear when Word updates the fields.");
    return null;
  }
}

// ---------------------------------------------------------------- main

async function main() {
  const files = fs.readdirSync(CONTENT).filter((f) => f.endsWith(".md")).sort();
  const abstractFile = files.find((f) => /abstract/i.test(f));
  const abstractText = fs.readFileSync(path.join(CONTENT, abstractFile), "utf8").replace(/<!--[\s\S]*?-->/g, "").trim().replace(/\s*\n\s*/g, " ");
  const blocks = [];
  for (const f of files.filter((x) => x !== abstractFile)) blocks.push(...parseMarkdown(fs.readFileSync(path.join(CONTENT, f), "utf8"), f));
  LABELS = number(blocks);
  const children = render(blocks);

  const first = await Packer.toBuffer(buildDocument(abstractText, children));
  let { buffer, tc } = await postProcess(first, null);
  if (!process.argv.includes("--no-toc-cache")) {
    const tmp = path.join(CACHE, "uncached.docx");
    fs.mkdirSync(CACHE, { recursive: true });
    fs.writeFileSync(tmp, buffer);
    const cache = readIndexes(tmp);
    if (cache) ({ buffer } = await postProcess(first, cache));
  }
  fs.writeFileSync(OUT, buffer);
  const counts = { chapters: 0, tables: 0, figures: 0, equations: 0 };
  for (const b of blocks) {
    if (b.kind === "chapter") counts.chapters++;
    if (b.type === "table") counts.tables++;
    if (b.type === "figure") counts.figures++;
    if (b.type === "directive" && b.name === "eq") counts.equations++;
  }
  console.log(`Wrote ${path.relative(ROOT, OUT)}: ${counts.chapters} chapters, ${counts.tables} tables, ${counts.figures} figures, ${counts.equations} equations, ${tc} contents entries.`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
