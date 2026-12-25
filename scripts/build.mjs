#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function loadBooks() {
  const src = fs.readFileSync(path.join(ROOT, "assets/books.js"), "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(src, sandbox, { filename: "assets/books.js" });
  const books = sandbox.window.PRE_READ_BOOKS;
  if (!Array.isArray(books)) {
    throw new Error("window.PRE_READ_BOOKS must be an array");
  }
  return books;
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeXhtmlFragment(html) {
  // Keep inline semantic tags valid in XHTML5 while escaping stray bare ampersands
  return String(html)
    .replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g, "&amp;")
    .replace(/<br\s*>/gi, "<br />")
    .replace(/<hr\s*>/gi, "<hr />");
}

function renderEntryListHtml(items, keyField, valField, showDeferred = false) {
  return (items || [])
    .map((item) => {
      const ipa = item.ipa ? `<span class="ipa">${escapeXml(item.ipa)}</span>` : "";
      const deferred =
        showDeferred && item.deferred
          ? `<span class="deferred">[Giải thích ngay trong cảnh]</span> `
          : "";
      return (
        `<div class="entry">` +
        `<dt><strong>${escapeXml(item[keyField])}</strong>${ipa}</dt>` +
        `<dd>${deferred}${sanitizeXhtmlFragment(item[valField])}</dd>` +
        `</div>`
      );
    })
    .join("\n");
}

function renderAlsoMentionedHtml(items) {
  if (!Array.isArray(items) || items.length === 0) return "";
  const list = items
    .map((item) => {
      const ipa = item.ipa ? ` <span class="ipa-inline">${escapeXml(item.ipa)}</span>` : "";
      return `<strong>${escapeXml(item.name)}</strong>${ipa} (${sanitizeXhtmlFragment(item.role)})`;
    })
    .join(" · ");
  return `<p class="also-mentioned"><strong>Cũng xuất hiện ở mở màn:</strong> ${list}</p>`;
}

function renderBriefingBlocksHtml(book, cp, isXhtml) {
  const data = cp || book;
  const isNonFiction = book.type === "nonfiction";
  const sec1Title = cp
    ? "01. Tóm tắt quay lại mạch đọc (Re-entry Recap)"
    : isNonFiction
      ? "01. Bối cảnh &amp; Vấn đề cốt lõi"
      : "01. Bối cảnh &amp; Tông truyện";
  const sec3Title = isNonFiction
    ? "03. Trục khái niệm &amp; Các phe"
    : "03. Dàn nhân vật mở màn";
  const sec1Text = sanitizeXhtmlFragment(cp ? cp.recap : book.context);

  const seriesBox =
    !cp && book.series && book.series.recap
      ? `<div class="series-box">` +
        `<p class="series-label">Bối cảnh từ cuốn trước · ${escapeXml(book.series.previousTitle || book.series.name)}</p>` +
        `<p>${sanitizeXhtmlFragment(book.series.recap)}</p>` +
        `</div>`
      : "";

  const watchouts = (data.watchouts || [])
    .map((w) => `<li>${sanitizeXhtmlFragment(w)}</li>`)
    .join("\n");
  const anchors = (data.anchors || [])
    .map((a) => `<li>${sanitizeXhtmlFragment(a)}</li>`)
    .join("\n");

  const metaTag = isXhtml ? "section" : "section";
  return `
${seriesBox}
<${metaTag} class="block">
  <h2>${sec1Title}</h2>
  <p>${sec1Text}</p>
</${metaTag}>

<${metaTag} class="block">
  <h2>02. Từ điển thế giới &amp; Ngôn ngữ đặc thù (No-Spoiler Glossary)</h2>
  <dl class="entries">
    ${renderEntryListHtml(data.glossary, "term", "def", true)}
  </dl>
</${metaTag}>

<${metaTag} class="block">
  <h2>${sec3Title}</h2>
  <dl class="entries">
    ${renderEntryListHtml(data.cast, "name", "role", false)}
  </dl>
  ${renderAlsoMentionedHtml(data.alsoMentioned)}
</${metaTag}>

<${metaTag} class="block">
  <h2>04. Cách đọc để không bị khựng (Style &amp; Pacing Watchouts)</h2>
  <ul>
    ${watchouts}
  </ul>
</${metaTag}>

<${metaTag} class="block">
  <h2>05. Điểm neo chú ý (What to Watch For)</h2>
  <ul>
    ${anchors}
  </ul>
</${metaTag}>`;
}

function buildStaticHtml(book) {
  const seriesKicker = book.series ? `${book.series.name} #${book.series.bookNumber} · ` : "";
  const checkpointsHtml = (book.checkpoints || [])
    .map(
      (cp) => `
      <details class="eink-gate">
        <summary>Mốc đọc tiếp: ${escapeXml(cp.label)} (${escapeXml(cp.progress || "")}) - Chỉ mở khi đã đọc tới mốc này</summary>
        <div class="eink-gate-body">
          <p class="boundary"><strong>Ranh giới không spoil:</strong> ${escapeXml(cp.spoilerBoundary)}</p>
          <p class="gate-note">${escapeXml(cp.gatePrompt || "")}</p>
          ${renderBriefingBlocksHtml(book, cp, false)}
        </div>
      </details>`
    )
    .join("\n");

  const issueTitle = encodeURIComponent(`[Glossary] ${book.title} (Bản E-ink) - `);
  const issueBody = encodeURIComponent(
    `Tên sách & mốc hiện tại: ${book.title} - Mở màn\nRanh giới đang xem: ${book.spoilerBoundary}\nTừ vựng / nhân vật bị khựng: \nVị trí trên Kindle (%): \nNgữ cảnh ngắn (tránh spoil): `
  );
  const issueUrl = `https://github.com/blackcatyfu-ops/pre-read-briefing/issues/new?labels=glossary-feedback&title=${issueTitle}&body=${issueBody}`;

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeXml(book.title)} - Bản E-ink / In PDF | Pre-read Briefing</title>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23201a13'/%3E%3Cpath d='M16 14h22c7 0 12 5 12 12v24H28c-6 0-12-4-12-10V14z' fill='%23f6f0e4'/%3E%3Cpath d='M25 14v30' stroke='%239a681c' stroke-width='3'/%3E%3Ccircle cx='39' cy='28' r='4' fill='%239a681c'/%3E%3C/svg%3E">
  <meta name="description" content="Bản định hướng tĩnh 2 phút, không spoil cho ${escapeXml(book.title)} (${escapeXml(book.author)}), tối ưu cho trình duyệt Kindle E-ink và in PDF.">
  <style>
    /* High-contrast, zero-JS stylesheet hardened for Kindle E-ink WebKit & Print */
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #ffffff;
      color: #111111;
      font-family: Georgia, "Times New Roman", serif;
      font-size: 17px;
      line-height: 1.65;
      padding: 18px 16px 40px;
      max-width: 720px;
      margin: 0 auto;
    }
    a { color: #111111; text-decoration: underline; }
    .nav {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px 14px;
      padding-bottom: 12px;
      margin-bottom: 18px;
      border-bottom: 2px solid #111111;
      font-family: sans-serif;
      font-size: 13px;
    }
    .nav-actions { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
    .print-btn {
      font-family: sans-serif;
      font-size: 13px;
      background: #ffffff;
      color: #111111;
      border: 1px solid #111111;
      padding: 4px 10px;
      cursor: pointer;
    }
    .kicker {
      font-family: sans-serif;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #333333;
      margin-bottom: 6px;
    }
    h1 { font-size: 28px; line-height: 1.2; margin-bottom: 4px; }
    .author { font-size: 16px; color: #333333; margin-bottom: 10px; }
    .boundary {
      border: 1px solid #111111;
      background: #f4f4f4;
      padding: 8px 12px;
      font-family: sans-serif;
      font-size: 13px;
      margin: 10px 0 18px;
    }
    .series-box {
      border-left: 4px solid #111111;
      background: #f7f7f7;
      padding: 10px 14px;
      margin-bottom: 18px;
      font-size: 15px;
    }
    .series-label {
      font-family: sans-serif;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      margin-bottom: 4px;
    }
    .block {
      margin-top: 20px;
      padding-top: 16px;
      border-top: 1px solid #999999;
    }
    h2 {
      font-family: sans-serif;
      font-size: 15px;
      font-weight: 700;
      margin-bottom: 10px;
      letter-spacing: 0.01em;
    }
    .entries .entry {
      margin-bottom: 10px;
      padding-bottom: 8px;
      border-bottom: 1px dotted #bbbbbb;
    }
    .entries .entry:last-child { border-bottom: 0; }
    dt { font-size: 16px; margin-bottom: 2px; }
    dd { font-size: 15.5px; color: #222222; }
    .ipa {
      display: inline-block;
      margin-left: 6px;
      font-family: sans-serif;
      font-size: 13px;
      color: #444444;
    }
    .ipa-inline { font-family: sans-serif; font-size: 13px; color: #444444; }
    .deferred {
      font-family: sans-serif;
      font-size: 12px;
      font-weight: 700;
      color: #111111;
    }
    .also-mentioned {
      margin-top: 10px;
      padding: 8px 12px;
      border-left: 3px solid #666666;
      background: #f6f6f6;
      font-size: 14.5px;
    }
    ul { padding-left: 20px; }
    li { margin-bottom: 8px; }
    code.term-ref { font-family: monospace; font-size: 0.9em; background: #eeeeee; padding: 0 3px; }
    .checkpoints-wrap {
      margin-top: 28px;
      padding-top: 16px;
      border-top: 2px solid #111111;
    }
    .eink-gate {
      border: 1px solid #111111;
      margin-top: 12px;
      background: #ffffff;
    }
    .eink-gate summary {
      padding: 10px 12px;
      font-family: sans-serif;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
      background: #f2f2f2;
    }
    .eink-gate-body { padding: 12px 14px 16px; }
    .gate-note { font-family: sans-serif; font-size: 13px; color: #333333; margin-bottom: 8px; }
    footer {
      margin-top: 28px;
      padding-top: 14px;
      border-top: 1px solid #111111;
      font-family: sans-serif;
      font-size: 13px;
      color: #333333;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
    }
    @media print {
      .nav, .print-btn, .eink-gate:not([open]) { display: none; }
      body { padding: 0; font-size: 11pt; }
      .block { page-break-inside: avoid; break-inside: avoid; }
    }
  </style>
</head>
<body>
  <nav class="nav" aria-label="Điều hướng bản E-ink">
    <a href="../#book/${escapeXml(book.id)}">← Bản đầy đủ (tương tác)</a>
    <div class="nav-actions">
      ${book.epub ? `<a href="../${escapeXml(book.epub)}" download>Tải EPUB (Kindle)</a>` : ""}
      <button type="button" class="print-btn" onclick="window.print()">In / Lưu PDF</button>
    </div>
  </nav>

  <header>
    <p class="kicker">${escapeXml(seriesKicker)}${escapeXml((book.genres || []).join(" · "))} · ${escapeXml(book.year)} · Bản E-ink tĩnh</p>
    <h1>${escapeXml(book.title)}</h1>
    <p class="author">${escapeXml(book.author)} · ${escapeXml(book.readTime)}</p>
    <p class="boundary"><strong>Ranh giới không spoil:</strong> ${escapeXml(book.spoilerBoundary)}</p>
  </header>

  <main>
    ${renderBriefingBlocksHtml(book, null, false)}
    ${
      checkpointsHtml
        ? `<section class="checkpoints-wrap"><h2>Các mốc đọc tiếp (đang thu gọn để tránh spoil)</h2><p class="gate-note">Chỉ bấm mở từng mốc khi bạn đã đọc tới đúng phần đó trên Kindle.</p>${checkpointsHtml}</section>`
        : ""
    }
  </main>

  <footer>
    <span>Cập nhật: ${escapeXml(book.updatedAt || "2026")}</span>
    <a href="${issueUrl}">Bị khựng ở từ nào? Báo bổ sung</a>
  </footer>
</body>
</html>
`;
}

// ---------- Pure Node.js ZIP builder (CRC32 + store/deflate) for EPUB 3 ----------
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[i] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function buildZip(entries) {
  // entries: [{ name, data: Buffer, store?: boolean }]
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, "utf8");
    const raw = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(entry.data, "utf8");
    const crc = crc32(raw);
    const useStore = Boolean(entry.store);
    const compressed = useStore ? raw : zlib.deflateRawSync(raw, { level: 9 });
    const method = useStore ? 0 : 8;

    const local = Buffer.alloc(30 + nameBuf.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4); // version needed
    local.writeUInt16LE(0, 6); // flags
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(0, 10); // mod time
    local.writeUInt16LE(0x5421, 12); // mod date
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(raw.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28); // extra len = 0
    nameBuf.copy(local, 30);

    localParts.push(local, compressed);

    const central = Buffer.alloc(46 + nameBuf.length);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4); // version made by
    central.writeUInt16LE(20, 6); // version needed
    central.writeUInt16LE(0, 8); // flags
    central.writeUInt16LE(method, 10);
    central.writeUInt16LE(0, 12);
    central.writeUInt16LE(0x5421, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(compressed.length, 20);
    central.writeUInt32LE(raw.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    nameBuf.copy(central, 46);

    centralParts.push(central);
    offset += local.length + compressed.length;
  }

  const centralSize = centralParts.reduce((s, b) => s + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, ...centralParts, eocd]);
}

function wrapXhtml(title, bodyInner) {
  return `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="vi" lang="vi">
<head>
  <meta charset="utf-8" />
  <title>${escapeXml(title)}</title>
  <link rel="stylesheet" type="text/css" href="style.css" />
</head>
<body>
${bodyInner}
</body>
</html>
`;
}

function buildEpub(book) {
  const uid = `urn:pre-read-briefing:${book.id}:${book.updatedAt || "2026-12-25"}`;
  const modified = `${book.updatedAt || "2026-12-25"}T00:00:00Z`;
  const epubCss = `
body { font-family: serif; line-height: 1.55; margin: 4%; }
h1 { font-size: 1.5em; margin-bottom: 0.2em; }
h2 { font-size: 1.12em; margin-top: 1.1em; margin-bottom: 0.35em; border-bottom: 1px solid #888; padding-bottom: 0.15em; }
.meta { font-family: sans-serif; font-size: 0.86em; margin-bottom: 0.6em; }
.boundary { font-family: sans-serif; font-size: 0.85em; border: 1px solid #444; padding: 0.45em 0.6em; margin: 0.6em 0 1em; }
.series-box { border-left: 3px solid #444; padding-left: 0.7em; margin: 0.7em 0 1em; }
.series-label { font-family: sans-serif; font-size: 0.8em; font-weight: bold; text-transform: uppercase; margin: 0 0 0.2em; }
dl.entries { margin: 0.3em 0; }
.entry { margin-bottom: 0.55em; }
dt { font-weight: bold; }
dd { margin-left: 0.8em; }
.ipa { font-family: sans-serif; font-weight: normal; font-size: 0.84em; margin-left: 0.35em; }
.ipa-inline { font-family: sans-serif; font-size: 0.84em; }
.deferred { font-family: sans-serif; font-size: 0.82em; font-weight: bold; }
.also-mentioned { margin-top: 0.7em; border-left: 2px solid #888; padding-left: 0.6em; font-size: 0.92em; }
ul { padding-left: 1.2em; }
li { margin-bottom: 0.4em; }
.gate { margin-top: 18%; text-align: center; border: 2px solid #333; padding: 1.4em 1em; }
code.term-ref { font-family: monospace; font-size: 0.9em; }
`;

  const containerXml = `<?xml version="1.0" encoding="utf-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml" />
  </rootfiles>
</container>
`;

  const openingTitle = `${book.title} - Pre-read Briefing`;
  const openingXhtml = wrapXhtml(
    openingTitle,
    `<h1>${escapeXml(book.title)}</h1>
<p class="meta">${escapeXml(book.author)} · ${escapeXml(book.year)} · ${escapeXml(book.readTime)}</p>
<p class="boundary"><strong>Ranh giới không spoil:</strong> ${escapeXml(book.spoilerBoundary)}</p>
${renderBriefingBlocksHtml(book, null, true)}`
  );

  const manifestItems = [
    `<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav" />`,
    `<item id="css" href="style.css" media-type="text/css" />`,
    `<item id="opening" href="opening.xhtml" media-type="application/xhtml+xml" />`
  ];
  const spineItems = [`<itemref idref="opening" />`];
  const navItems = [`<li><a href="opening.xhtml">Mở màn (${escapeXml(book.spoilerBoundary)})</a></li>`];

  const extraEntries = [];
  (book.checkpoints || []).forEach((cp, idx) => {
    const gateFile = `gate-${idx}.xhtml`;
    const cpFile = `checkpoint-${idx}.xhtml`;
    const gateXhtml = wrapXhtml(
      `Cảnh báo spoil - ${cp.label}`,
      `<div class="gate">
<h1>Cảnh báo ranh giới đọc</h1>
<p class="meta">Mốc tiếp theo: <strong>${escapeXml(cp.label)}</strong> (${escapeXml(cp.progress || "")})</p>
<p>${escapeXml(cp.gatePrompt || "Chỉ lật sang trang sau khi bạn đã đọc tới đúng cảnh mốc này.")}</p>
<p><a href="${cpFile}">Tôi đã đọc tới mốc này - Mở trang tiếp theo</a></p>
</div>`
    );
    const cpXhtml = wrapXhtml(
      `${book.title} - ${cp.label}`,
      `<h1>${escapeXml(book.title)}: ${escapeXml(cp.label)}</h1>
<p class="boundary"><strong>Ranh giới không spoil:</strong> ${escapeXml(cp.spoilerBoundary)}</p>
${renderBriefingBlocksHtml(book, cp, true)}`
    );

    manifestItems.push(
      `<item id="gate-${idx}" href="${gateFile}" media-type="application/xhtml+xml" />`,
      `<item id="cp-${idx}" href="${cpFile}" media-type="application/xhtml+xml" />`
    );
    spineItems.push(`<itemref idref="gate-${idx}" />`, `<itemref idref="cp-${idx}" />`);
    navItems.push(
      `<li><a href="${gateFile}">Cảnh báo: ${escapeXml(cp.label)} (${escapeXml(cp.progress || "")})</a></li>`
    );
    extraEntries.push(
      { name: `OEBPS/${gateFile}`, data: gateXhtml },
      { name: `OEBPS/${cpFile}`, data: cpXhtml }
    );
  });

  const navXhtml = wrapXhtml(
    "Mục lục",
    `<nav xmlns:epub="http://www.idpf.org/2007/ops" epub:type="toc" id="toc">
<h1>Mục lục - ${escapeXml(book.title)}</h1>
<ol>
${navItems.join("\n")}
</ol>
</nav>`
  );

  const contentOpf = `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" xml:lang="vi" unique-identifier="uid">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="uid">${escapeXml(uid)}</dc:identifier>
    <dc:title>${escapeXml(book.title)} - Pre-read Briefing</dc:title>
    <dc:creator>${escapeXml(book.author)}</dc:creator>
    <dc:language>vi</dc:language>
    <dc:description>Pre-read Briefing 2 phút, không spoil cho ${escapeXml(book.title)} (${escapeXml(book.author)}).</dc:description>
    <meta property="dcterms:modified">${modified}</meta>
  </metadata>
  <manifest>
    ${manifestItems.join("\n    ")}
  </manifest>
  <spine>
    ${spineItems.join("\n    ")}
  </spine>
</package>
`;

  // mimetype MUST be first entry, stored uncompressed, no extra field
  return buildZip([
    { name: "mimetype", data: "application/epub+zip", store: true },
    { name: "META-INF/container.xml", data: containerXml },
    { name: "OEBPS/content.opf", data: contentOpf },
    { name: "OEBPS/nav.xhtml", data: navXhtml },
    { name: "OEBPS/style.css", data: epubCss },
    { name: "OEBPS/opening.xhtml", data: openingXhtml },
    ...extraEntries
  ]);
}

function updateIndexNoscript(books) {
  const indexPath = path.join(ROOT, "index.html");
  let html = fs.readFileSync(indexPath, "utf8");
  const startMark = "<!-- STATIC-NOSCRIPT-START -->";
  const endMark = "<!-- STATIC-NOSCRIPT-END -->";
  const sIdx = html.indexOf(startMark);
  const eIdx = html.indexOf(endMark);
  if (sIdx === -1 || eIdx === -1) {
    throw new Error("Missing STATIC-NOSCRIPT markers in index.html");
  }
  const items = books
    .map((b) => {
      const epubLink = b.epub ? ` · <a href="${escapeXml(b.epub)}" download>Tải EPUB</a>` : "";
      return `<li><a href="books/${escapeXml(b.id)}.html"><strong>${escapeXml(b.title)}</strong> (${escapeXml(b.author)}, ${escapeXml(b.year)})</a>${epubLink}</li>`;
    })
    .join("\n        ");
  const replacement = `${startMark}\n        <ul>\n        ${items}\n        </ul>\n        ${endMark}`;
  html = html.slice(0, sIdx) + replacement + html.slice(eIdx + endMark.length);
  fs.writeFileSync(indexPath, html, "utf8");
}

function buildServiceWorker(books) {
  const urls = new Set([
    "./",
    "./index.html",
    "./manifest.webmanifest",
    "./assets/fonts.css",
    "./assets/style.css",
    "./assets/books.js",
    "./assets/app.js"
  ]);

  books.forEach((b) => {
    if (b.cover) urls.add(`./${b.cover}`);
    if (b.epub) urls.add(`./${b.epub}`);
    urls.add(`./books/${b.id}.html`);
  });

  const fontsDir = path.join(ROOT, "assets/fonts");
  if (fs.existsSync(fontsDir)) {
    fs.readdirSync(fontsDir)
      .filter((f) => f.endsWith(".woff2"))
      .sort()
      .forEach((f) => urls.add(`./assets/fonts/${f}`));
  }

  const list = Array.from(urls).sort();
  const hash = crypto.createHash("sha256");
  for (const rel of list) {
    if (rel === "./") continue;
    const fp = path.join(ROOT, rel.replace(/^\.\//, ""));
    if (fs.existsSync(fp)) {
      hash.update(rel);
      hash.update(fs.readFileSync(fp));
    }
  }
  const version = `prb-${hash.digest("hex").slice(0, 10)}`;

  const swCode = `// Auto-generated by scripts/build.mjs - do not edit PRECACHE_URLS manually.
const CACHE_NAME = ${JSON.stringify(version)};
const NETWORK_TIMEOUT_MS = 3500;
const PRECACHE_URLS = ${JSON.stringify(list, null, 2)};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function fetchWithTimeout(request, timeoutMs) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), timeoutMs);
    fetch(request)
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first with timeout fallback to Cache Storage so updates never get stuck stale
  event.respondWith(
    fetchWithTimeout(req, NETWORK_TIMEOUT_MS)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: req.mode === "navigate" }).then((cached) => {
          if (cached) return cached;
          if (req.mode === "navigate") {
            return caches.match("./index.html");
          }
          return new Response("Offline", { status: 503, statusText: "Offline" });
        })
      )
  );
});
`;
  fs.writeFileSync(path.join(ROOT, "sw.js"), swCode, "utf8");
  return { version, count: list.length };
}

function main() {
  const books = loadBooks();
  const booksDir = path.join(ROOT, "books");
  const epubsDir = path.join(ROOT, "assets/epubs");
  fs.mkdirSync(booksDir, { recursive: true });
  fs.mkdirSync(epubsDir, { recursive: true });

  for (const book of books) {
    const staticHtml = buildStaticHtml(book);
    fs.writeFileSync(path.join(booksDir, `${book.id}.html`), staticHtml, "utf8");

    const epubBuf = buildEpub(book);
    const epubPath = path.join(epubsDir, `${book.id}.epub`);
    fs.writeFileSync(epubPath, epubBuf);
    console.log(`Built ${book.id}: books/${book.id}.html + assets/epubs/${book.id}.epub (${(epubBuf.length / 1024).toFixed(1)} KB)`);
  }

  updateIndexNoscript(books);
  const swInfo = buildServiceWorker(books);
  console.log(`Updated index.html <noscript> and sw.js (${swInfo.version}, ${swInfo.count} precached URLs)`);
}

main();
