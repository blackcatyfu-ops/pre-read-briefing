#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const TOKEN_MIN = 220;
const TOKEN_MAX = 430;
const FORBIDDEN_DASH_RE = /[\u2013\u2014]/g;
const KEBAB_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const IPA_RE = /^\/[^/]+\/(?:\s*·\s*\/[^/]+\/)*$/;

function loadBooks() {
  const src = fs.readFileSync(path.join(ROOT, "assets/books.js"), "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(src, sandbox, { filename: "assets/books.js" });
  return sandbox.window.PRE_READ_BOOKS;
}

function stripHtml(str) {
  return String(str || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function countWords(chunks) {
  const text = stripHtml(chunks.join(" "));
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
}

function entityKey(label) {
  return stripHtml(label)
    .toLowerCase()
    .replace(/\([^)]*\)/g, "")
    .replace(/[^a-z0-9\u00c0-\u024f\u1e00-\u1eff\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function checkDuplicates(scope, data, errors) {
  const seen = new Map();
  const add = (kind, raw) => {
    const key = entityKey(raw);
    if (!key) return;
    if (seen.has(key)) {
      errors.push(`[${scope}] Duplicate entity "${raw}" (${kind} duplicates ${seen.get(key)})`);
    } else {
      seen.set(key, `${kind}: "${raw}"`);
    }
  };
  (data.glossary || []).forEach((g) => add("glossary", g.term));
  (data.cast || []).forEach((c) => add("cast", c.name));
  (data.alsoMentioned || []).forEach((a) => add("alsoMentioned", a.name));
}

function checkIpa(scope, items, field, errors) {
  (items || []).forEach((item) => {
    if (item.ipa !== undefined && item.ipa !== null && item.ipa !== "") {
      if (typeof item.ipa !== "string" || !IPA_RE.test(item.ipa.trim())) {
        errors.push(`[${scope}] Invalid IPA on "${item[field]}": "${item.ipa}" (expected /.../)`);
      }
    }
  });
}

function verifyEpub(relPath, errors) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) {
    errors.push(`Missing EPUB file: ${relPath}`);
    return;
  }
  const buf = fs.readFileSync(full);
  if (buf.length < 60 || buf.readUInt32LE(0) !== 0x04034b50) {
    errors.push(`Invalid ZIP signature in EPUB: ${relPath}`);
    return;
  }
  const method = buf.readUInt16LE(8);
  const nameLen = buf.readUInt16LE(26);
  const extraLen = buf.readUInt16LE(28);
  const name = buf.subarray(30, 30 + nameLen).toString("utf8");
  const payload = buf.subarray(30 + nameLen + extraLen, 30 + nameLen + extraLen + 20).toString("utf8");
  if (name !== "mimetype" || method !== 0 || extraLen !== 0 || payload !== "application/epub+zip") {
    errors.push(
      `Invalid EPUB mimetype header in ${relPath}: name="${name}", method=${method}, extraLen=${extraLen}, payload="${payload}"`
    );
  }
}

function main() {
  const errors = [];
  const stats = [];
  const books = loadBooks();

  if (!Array.isArray(books) || books.length === 0) {
    errors.push("assets/books.js must export a non-empty array");
  }

  const seenIds = new Set();
  for (const book of books || []) {
    const scope = book.id || "<missing-id>";
    for (const field of ["id", "title", "author", "year", "type", "genres", "readTime", "spoilerBoundary", "teaser", "context", "glossary", "cast", "watchouts", "anchors"]) {
      if (book[field] === undefined || book[field] === null || book[field] === "") {
        errors.push(`[${scope}] Missing required field: ${field}`);
      }
    }
    if (!KEBAB_RE.test(book.id || "")) {
      errors.push(`[${scope}] id must be kebab-case`);
    }
    if (seenIds.has(book.id)) {
      errors.push(`[${scope}] Duplicate book id`);
    }
    seenIds.add(book.id);

    if (!String(book.spoilerBoundary || "").includes("%")) {
      errors.push(`[${scope}] spoilerBoundary must include Kindle %`);
    }
    if (/\btrang\s*\d/i.test(book.spoilerBoundary || "")) {
      errors.push(`[${scope}] spoilerBoundary must not use print page numbers ("trang ...")`);
    }
    if (stripHtml(book.teaser).toLowerCase() === stripHtml(book.context).toLowerCase()) {
      errors.push(`[${scope}] teaser must be distinct from context`);
    }
    if ((book.cast || []).length > 5) {
      errors.push(`[${scope}] Focal cast exceeds cap of 5 (${book.cast.length})`);
    }

    checkDuplicates(scope, book, errors);
    checkIpa(scope, book.glossary, "term", errors);
    checkIpa(scope, book.cast, "name", errors);
    checkIpa(scope, book.alsoMentioned, "name", errors);

    const openWords = countWords([
      book.series ? book.series.recap || "" : "",
      book.context,
      ...(book.glossary || []).map((g) => `${g.term} ${g.def}`),
      ...(book.cast || []).map((c) => `${c.name} ${c.role}`),
      ...(book.alsoMentioned || []).map((a) => `${a.name} ${a.role}`),
      ...(book.watchouts || []),
      ...(book.anchors || [])
    ]);
    stats.push({ scope: `${book.id} (opening)`, words: openWords });
    if (openWords < TOKEN_MIN || openWords > TOKEN_MAX) {
      errors.push(`[${scope}] Opening word count ${openWords} out of range [${TOKEN_MIN}-${TOKEN_MAX}]`);
    }

    if (book.cover && !fs.existsSync(path.join(ROOT, book.cover))) {
      errors.push(`[${scope}] Missing cover file: ${book.cover}`);
    }
    const staticPage = `books/${book.id}.html`;
    if (!fs.existsSync(path.join(ROOT, staticPage))) {
      errors.push(`[${scope}] Missing static e-ink page: ${staticPage} (run node scripts/build.mjs)`);
    }
    if (book.epub) {
      verifyEpub(book.epub, errors);
    }

    const cpIds = new Set();
    for (const cp of book.checkpoints || []) {
      const cpScope = `${book.id}#${cp.id}`;
      for (const f of ["id", "label", "progress", "spoilerBoundary", "gatePrompt", "recap", "glossary", "cast", "watchouts", "anchors"]) {
        if (cp[f] === undefined || cp[f] === null || cp[f] === "") {
          errors.push(`[${cpScope}] Missing required checkpoint field: ${f}`);
        }
      }
      if (!KEBAB_RE.test(cp.id || "")) errors.push(`[${cpScope}] checkpoint id must be kebab-case`);
      if (cpIds.has(cp.id)) errors.push(`[${cpScope}] Duplicate checkpoint id`);
      cpIds.add(cp.id);
      if (!String(cp.spoilerBoundary || "").includes("%")) {
        errors.push(`[${cpScope}] checkpoint spoilerBoundary must include Kindle %`);
      }
      if (/\btrang\s*\d/i.test(cp.spoilerBoundary || "")) {
        errors.push(`[${cpScope}] checkpoint spoilerBoundary must not use print page numbers`);
      }
      if ((cp.cast || []).length > 5) {
        errors.push(`[${cpScope}] checkpoint cast exceeds cap of 5`);
      }
      checkDuplicates(cpScope, cp, errors);
      checkIpa(cpScope, cp.glossary, "term", errors);
      checkIpa(cpScope, cp.cast, "name", errors);
      checkIpa(cpScope, cp.alsoMentioned, "name", errors);

      const cpWords = countWords([
        cp.recap,
        ...(cp.glossary || []).map((g) => `${g.term} ${g.def}`),
        ...(cp.cast || []).map((c) => `${c.name} ${c.role}`),
        ...(cp.alsoMentioned || []).map((a) => `${a.name} ${a.role}`),
        ...(cp.watchouts || []),
        ...(cp.anchors || [])
      ]);
      stats.push({ scope: cpScope, words: cpWords });
      if (cpWords < TOKEN_MIN || cpWords > TOKEN_MAX) {
        errors.push(`[${cpScope}] Checkpoint word count ${cpWords} out of range [${TOKEN_MIN}-${TOKEN_MAX}]`);
      }
    }
  }

  // Check fonts referenced in assets/fonts.css
  const fontsCssPath = path.join(ROOT, "assets/fonts.css");
  if (!fs.existsSync(fontsCssPath)) {
    errors.push("Missing assets/fonts.css");
  } else {
    const fontsCss = fs.readFileSync(fontsCssPath, "utf8");
    const fontMatches = Array.from(fontsCss.matchAll(/url\(['"]?([^'")]+)['"]?\)/g));
    for (const m of fontMatches) {
      const fp = path.join(ROOT, "assets", m[1]);
      if (!fs.existsSync(fp)) {
        errors.push(`Missing font file referenced in assets/fonts.css: assets/${m[1]}`);
      }
    }
  }

  // Check sw.js precache URLs exist on disk
  const swPath = path.join(ROOT, "sw.js");
  if (!fs.existsSync(swPath)) {
    errors.push("Missing sw.js (run node scripts/build.mjs)");
  } else {
    const swSrc = fs.readFileSync(swPath, "utf8");
    const m = swSrc.match(/PRECACHE_URLS\s*=\s*(\[[\s\S]*?\]);/);
    if (!m) {
      errors.push("Could not parse PRECACHE_URLS in sw.js");
    } else {
      const urls = JSON.parse(m[1]);
      for (const rel of urls) {
        if (rel === "./") continue;
        const fp = path.join(ROOT, rel.replace(/^\.\//, ""));
        if (!fs.existsSync(fp)) {
          errors.push(`Missing file listed in sw.js PRECACHE_URLS: ${rel}`);
        }
      }
    }
  }

  // Dash check across repo text files
  const scanFiles = [
    "assets/books.js",
    "assets/app.js",
    "assets/style.css",
    "index.html",
    "README.md",
    "sw.js",
    ".github/ISSUE_TEMPLATE/glossary-feedback.yml"
  ];
  const booksDir = path.join(ROOT, "books");
  if (fs.existsSync(booksDir)) {
    fs.readdirSync(booksDir)
      .filter((f) => f.endsWith(".html"))
      .forEach((f) => scanFiles.push(`books/${f}`));
  }
  for (const rel of scanFiles) {
    const fp = path.join(ROOT, rel);
    if (!fs.existsSync(fp)) continue;
    const text = fs.readFileSync(fp, "utf8");
    const hits = text.match(FORBIDDEN_DASH_RE);
    if (hits) {
      errors.push(`Found ${hits.length} forbidden em/en dash(es) in ${rel}`);
    }
  }

  console.log("Word count summary (target 250-400, allowed 220-430):");
  for (const row of stats) {
    const ok = row.words >= TOKEN_MIN && row.words <= TOKEN_MAX ? "OK" : "FAIL";
    console.log(`  [${ok}] ${row.scope}: ${row.words} words`);
  }

  if (errors.length > 0) {
    console.error(`\nValidation FAILED with ${errors.length} error(s):`);
    errors.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }
  console.log("\nValidation PASSED: 0 errors.");
}

main();
