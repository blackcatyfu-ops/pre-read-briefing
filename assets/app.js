(function () {
  "use strict";

  const BOOKS = Array.isArray(window.PRE_READ_BOOKS) ? window.PRE_READ_BOOKS : [];
  const REPO_ISSUES_NEW = "https://github.com/blackcatyfu-ops/pre-read-briefing/issues/new";
  const REQUEST_API_BASE = "https://pre-read-requests-api-376151538142.asia-east1.run.app";
  const STORAGE_THEME = "prb-theme";
  const STORAGE_FONT = "prb-font-size";
  const STORAGE_CHECKPOINTS = "prb-checkpoints-v1";
  const STORAGE_REQUESTS = "prb-book-requests";
  const STORAGE_VOTED = "prb-voted-requests";
  const FONT_MIN = 15;
  const FONT_MAX = 21;
  const FONT_DEFAULT = 16.5;

  const els = {
    html: document.documentElement,
    metaTheme: document.getElementById("meta-theme-color"),
    progressBar: document.getElementById("progress-bar"),
    themeBtn: document.getElementById("theme-toggle-btn"),
    themeLabel: document.getElementById("theme-toggle-label"),
    fontDecBtn: document.getElementById("font-dec-btn"),
    fontIncBtn: document.getElementById("font-inc-btn"),
    searchInput: document.getElementById("global-search-input"),
    searchKbd: document.getElementById("search-kbd-hint"),
    searchClear: document.getElementById("search-clear-btn"),
    quickMatches: document.getElementById("quick-matches"),
    shelfView: document.getElementById("shelf-view"),
    filterBar: document.getElementById("filter-bar"),
    shelfCount: document.getElementById("shelf-count"),
    booksGrid: document.getElementById("books-grid"),
    shelfEmpty: document.getElementById("shelf-empty-state"),
    wishlistSection: document.getElementById("wishlist-section"),
    wishlistList: document.getElementById("wishlist-list"),
    emptyRequestBtn: document.getElementById("empty-request-btn"),
    resetFiltersBtn: document.getElementById("reset-filters-btn"),
    openRequestBtn: document.getElementById("open-request-btn"),
    footerRequestBtn: document.getElementById("footer-request-btn"),
    readerView: document.getElementById("reader-view"),
    backBtn: document.getElementById("back-to-shelf-btn"),
    bookSwitcherSelect: document.getElementById("book-switcher-select"),
    copyLinkBtn: document.getElementById("copy-link-btn"),
    readerHeader: document.getElementById("reader-header"),
    checkpointBar: document.getElementById("checkpoint-bar"),
    briefSheet: document.getElementById("brief-sheet"),
    readerUtilityBar: document.getElementById("reader-utility-bar"),
    readerFooter: document.getElementById("reader-footer"),
    sectionJumps: document.getElementById("section-jumps"),
    requestDialog: document.getElementById("request-book-dialog"),
    closeRequestBtn: document.getElementById("close-request-btn"),
    requestForm: document.getElementById("request-book-form"),
    reqTitle: document.getElementById("req-title"),
    reqAuthor: document.getElementById("req-author"),
    reqType: document.getElementById("req-type"),
    reqBoundary: document.getElementById("req-boundary"),
    reqNotes: document.getElementById("req-notes"),
    reqWebsite: document.getElementById("req-website"),
    submitRequestBtn: document.getElementById("submit-request-btn"),
    copyRequestBtn: document.getElementById("copy-request-btn"),
    recentRequestsWrap: document.getElementById("recent-requests-wrap"),
    recentRequestsList: document.getElementById("recent-requests-list"),
    clearRequestsBtn: document.getElementById("clear-requests-btn"),
    toast: document.getElementById("toast")
  };

  let activeGenre = "Tất cả";
  let searchQuery = "";
  let currentBookId = null;
  let currentCheckpointId = null;
  let toastTimer = null;
  let jumpObserver = null;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function stripHtml(str) {
    return String(str).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }

  function normalize(str) {
    return stripHtml(str)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function slugify(str) {
    return normalize(str)
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2400);
  }

  function getUnlockedMap() {
    try {
      const raw = localStorage.getItem(STORAGE_CHECKPOINTS);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function isUnlocked(bookId, cpId) {
    if (!cpId) return true;
    const map = getUnlockedMap();
    return Array.isArray(map[bookId]) && map[bookId].includes(cpId);
  }

  function unlockCheckpoint(bookId, cpId) {
    const map = getUnlockedMap();
    const list = Array.isArray(map[bookId]) ? map[bookId] : [];
    if (!list.includes(cpId)) {
      list.push(cpId);
      map[bookId] = list;
      try {
        localStorage.setItem(STORAGE_CHECKPOINTS, JSON.stringify(map));
      } catch (_) {}
    }
  }

  function lockCheckpoint(bookId, cpId) {
    const map = getUnlockedMap();
    if (!Array.isArray(map[bookId])) return;
    map[bookId] = map[bookId].filter((id) => id !== cpId);
    try {
      localStorage.setItem(STORAGE_CHECKPOINTS, JSON.stringify(map));
    } catch (_) {}
  }

  function applyTheme(theme) {
    const next = theme === "obsidian" ? "obsidian" : "parchment";
    els.html.setAttribute("data-theme", next);
    if (els.themeLabel) {
      els.themeLabel.textContent = next === "obsidian" ? "Giấy" : "Đêm";
    }
    if (els.metaTheme) {
      els.metaTheme.setAttribute("content", next === "obsidian" ? "#0c0b09" : "#f6f0e4");
    }
    try {
      localStorage.setItem(STORAGE_THEME, next);
    } catch (_) {}
  }

  function applyFontSize(size) {
    const clamped = Math.min(FONT_MAX, Math.max(FONT_MIN, Number(size) || FONT_DEFAULT));
    els.html.style.setProperty("--body-size", clamped + "px");
    try {
      localStorage.setItem(STORAGE_FONT, String(clamped));
    } catch (_) {}
    return clamped;
  }

  function initPreferences() {
    let savedTheme = "parchment";
    let savedFont = FONT_DEFAULT;
    try {
      savedTheme = localStorage.getItem(STORAGE_THEME) || "parchment";
      const parsed = parseFloat(localStorage.getItem(STORAGE_FONT));
      if (!Number.isNaN(parsed)) savedFont = parsed;
    } catch (_) {}
    applyTheme(savedTheme);
    applyFontSize(savedFont);
  }

  function buildCoverMarkup(book, isReader) {
    const cls = isReader ? "reader-cover-wrap" : "book-cover-wrap";
    if (book.cover) {
      return (
        `<div class="${cls}">` +
        `<img class="book-cover-img" src="${escapeHtml(book.cover)}" alt="Bìa minh họa ${escapeHtml(book.title)}" loading="${isReader ? "eager" : "lazy"}" decoding="async">` +
        `</div>`
      );
    }
    return (
      `<div class="${cls}">` +
      `<div class="cover-fallback">` +
      `<span class="cover-fallback-genre">${escapeHtml((book.genres || [])[0] || "Sách")}</span>` +
      `<span class="cover-fallback-title">${escapeHtml(book.title)}</span>` +
      `<span class="cover-fallback-author">${escapeHtml(book.author)}</span>` +
      `</div>` +
      `</div>`
    );
  }

  function shieldIconSvg() {
    return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3 4.5 6.2v5.4c0 4.6 3.2 8.2 7.5 9.4 4.3-1.2 7.5-4.8 7.5-9.4V6.2L12 3Z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="m9 12.2 2 2 4-4.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  function lockIconSvg(size) {
    const s = size || 13;
    return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" stroke-width="1.9"/><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`;
  }

  function checkIconSvg() {
    return `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  function shortOpeningProgress(boundary) {
    const m = String(boundary || "").match(/~\s*\d+%[^-·,]*/);
    return m ? m[0].trim() : "Mở đầu";
  }

  function collectGenres() {
    const set = new Set(["Tất cả"]);
    BOOKS.forEach((b) => {
      (b.genres || []).forEach((g) => set.add(g));
    });
    return Array.from(set);
  }

  function renderFilters() {
    const genres = collectGenres();
    els.filterBar.innerHTML = genres
      .map((g) => {
        const isActive = g === activeGenre;
        const id = "filter-" + slugify(g || "all");
        return `<button type="button" role="tab" id="${escapeHtml(id)}" class="filter-btn${isActive ? " active" : ""}" data-genre="${escapeHtml(g)}" aria-selected="${isActive}">${escapeHtml(g)}</button>`;
      })
      .join("");
  }

  function getBookSearchableText(book) {
    const parts = [
      book.title,
      book.author,
      book.teaser,
      book.context,
      book.series ? `${book.series.name} ${book.series.recap || ""}` : "",
      ...(book.genres || []),
      ...(book.glossary || []).map((g) => `${g.term} ${g.ipa || ""} ${g.def}`),
      ...(book.cast || []).map((c) => `${c.name} ${c.ipa || ""} ${c.role}`),
      ...(book.alsoMentioned || []).map((a) => `${a.name} ${a.ipa || ""} ${a.role}`)
    ];

    (book.checkpoints || []).forEach((cp) => {
      if (!isUnlocked(book.id, cp.id)) return;
      parts.push(
        cp.label,
        cp.recap || "",
        ...(cp.glossary || []).map((g) => `${g.term} ${g.ipa || ""} ${g.def}`),
        ...(cp.cast || []).map((c) => `${c.name} ${c.ipa || ""} ${c.role}`),
        ...(cp.alsoMentioned || []).map((a) => `${a.name} ${a.ipa || ""} ${a.role}`)
      );
    });

    return normalize(parts.join(" "));
  }

  function getFilteredBooks() {
    const q = normalize(searchQuery);
    return BOOKS.filter((book) => {
      const matchesGenre = activeGenre === "Tất cả" || (book.genres || []).includes(activeGenre);
      if (!matchesGenre) return false;
      if (!q) return true;
      return getBookSearchableText(book).includes(q);
    });
  }

  function formatByline(book) {
    const parts = [`<span class="byline-author">${escapeHtml(book.author)}</span>`];
    if (book.series) {
      parts.push(escapeHtml(`${book.series.name} #${book.series.bookNumber}`));
    }
    if (Array.isArray(book.genres) && book.genres.length > 0) {
      parts.push(escapeHtml(book.genres.join(", ")));
    }
    if (book.year) {
      parts.push(escapeHtml(book.year));
    }
    return parts.join(" · ");
  }

  function renderShelf() {
    const filtered = getFilteredBooks();
    els.shelfCount.textContent = `${filtered.length} / ${BOOKS.length} cuốn`;

    if (filtered.length === 0) {
      els.booksGrid.innerHTML = "";
      els.shelfEmpty.hidden = false;
      return;
    }
    els.shelfEmpty.hidden = true;

    els.booksGrid.innerHTML = filtered
      .map((book) => {
        const cpCount = Array.isArray(book.checkpoints) ? book.checkpoints.length : 0;
        const metaExtra = cpCount > 0 ? ` · ${cpCount} mốc đọc tiếp` : "";
        return (
          `<article class="book-entry" tabindex="0" role="link" data-book-id="${escapeHtml(book.id)}" id="card-${escapeHtml(book.id)}" aria-label="Mở bản brief ${escapeHtml(book.title)} của ${escapeHtml(book.author)}">` +
          buildCoverMarkup(book, false) +
          `<div class="book-meta-col">` +
          `<h2 class="book-title">${escapeHtml(book.title)}</h2>` +
          `<p class="book-byline">${formatByline(book)}</p>` +
          `<p class="book-teaser">${escapeHtml(book.teaser)}</p>` +
          `<div class="book-facts">` +
          `<span class="spoiler-note">${shieldIconSvg()}<span>${escapeHtml(book.spoilerBoundary)}</span></span>` +
          `<div class="book-bottom-row">` +
          `<span class="book-readtime">${escapeHtml(book.readTime)}${escapeHtml(metaExtra)}</span>` +
          `<span class="book-cta">Đọc bản brief <span class="book-cta-arrow" aria-hidden="true">→</span></span>` +
          `</div>` +
          `</div>` +
          `</div>` +
          `</article>`
        );
      })
      .join("");
  }

  function indexSectionEntries(results, book, cp, sectionData, q) {
    const cpId = cp ? cp.id : "";
    const scopeLabel = cp ? `${book.title} (${cp.label})` : book.title;

    (sectionData.glossary || []).forEach((item, idx) => {
      const hay = normalize(`${item.term} ${item.ipa || ""} ${item.def}`);
      if (hay.includes(q)) {
        results.push({
          bookId: book.id,
          cpId,
          scopeLabel,
          kind: "glossary",
          anchorId: `entry-glossary-${idx}`,
          label: item.term,
          desc: stripHtml(item.def)
        });
      }
    });

    (sectionData.cast || []).forEach((item, idx) => {
      const hay = normalize(`${item.name} ${item.ipa || ""} ${item.role}`);
      if (hay.includes(q)) {
        results.push({
          bookId: book.id,
          cpId,
          scopeLabel,
          kind: "cast",
          anchorId: `entry-cast-${idx}`,
          label: item.name,
          desc: stripHtml(item.role)
        });
      }
    });

    (sectionData.alsoMentioned || []).forEach((item) => {
      const hay = normalize(`${item.name} ${item.ipa || ""} ${item.role}`);
      if (hay.includes(q)) {
        results.push({
          bookId: book.id,
          cpId,
          scopeLabel,
          kind: "also",
          anchorId: "entry-also-mentioned",
          label: item.name,
          desc: stripHtml(item.role)
        });
      }
    });
  }

  function findQuickMatches(query) {
    const q = normalize(query);
    if (q.length < 2) return [];
    const results = [];

    BOOKS.forEach((book) => {
      indexSectionEntries(results, book, null, book, q);
      (book.checkpoints || []).forEach((cp) => {
        // Spoiler isolation: never index locked checkpoints
        if (!isUnlocked(book.id, cp.id)) return;
        indexSectionEntries(results, book, cp, cp, q);
      });
    });

    return results.slice(0, 8);
  }

  function renderQuickMatches() {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      els.quickMatches.hidden = true;
      els.quickMatches.innerHTML = "";
      return;
    }
    const matches = findQuickMatches(trimmed);
    if (matches.length === 0) {
      els.quickMatches.innerHTML = `<div class="quick-match-empty">Không có mục nào khớp với "${escapeHtml(trimmed)}" trong các mốc đã mở khóa.</div>`;
      els.quickMatches.hidden = false;
      return;
    }

    const kindLabel = (k) => {
      if (k === "glossary") return "Từ điển";
      if (k === "also") return "Xuất hiện sớm";
      return "Nhân vật";
    };

    els.quickMatches.innerHTML =
      `<div class="quick-matches-head">Khớp nhanh ${matches.length} mục (chỉ tìm trong mốc đã mở)</div>` +
      matches
        .map(
          (m) =>
            `<button type="button" class="quick-match-item" data-book-id="${escapeHtml(m.bookId)}" data-cp-id="${escapeHtml(m.cpId)}" data-anchor="${escapeHtml(m.anchorId)}">` +
            `<div class="qm-top">` +
            `<span class="qm-term">${escapeHtml(m.label)}</span>` +
            `<span class="qm-book">${escapeHtml(m.scopeLabel)} · ${kindLabel(m.kind)}</span>` +
            `</div>` +
            `<span class="qm-desc">${escapeHtml(m.desc)}</span>` +
            `</button>`
        )
        .join("");
    els.quickMatches.hidden = false;
  }

  function renderBookSwitcher(activeId) {
    if (!els.bookSwitcherSelect) return;
    els.bookSwitcherSelect.innerHTML = BOOKS.map((b) => {
      const selected = b.id === activeId ? " selected" : "";
      return `<option value="${escapeHtml(b.id)}"${selected}>${escapeHtml(b.title)}</option>`;
    }).join("");
  }

  function renderCheckpointBar(book, activeCpId) {
    const cps = Array.isArray(book.checkpoints) ? book.checkpoints : [];
    if (cps.length === 0) {
      els.checkpointBar.hidden = true;
      els.checkpointBar.innerHTML = "";
      return;
    }

    const openActive = !activeCpId;
    const tabs = [
      `<button type="button" role="tab" class="cp-tab${openActive ? " active" : ""}" aria-selected="${openActive}" data-cp-tab="">` +
      `<span>Mở màn</span>` +
      `<span class="cp-tab-meta">${escapeHtml(shortOpeningProgress(book.spoilerBoundary))}</span>` +
      `</button>`
    ];

    cps.forEach((cp) => {
      const active = activeCpId === cp.id;
      const unlocked = isUnlocked(book.id, cp.id);
      const icon = unlocked ? checkIconSvg() : lockIconSvg(12);
      tabs.push(
        `<button type="button" role="tab" class="cp-tab${active ? " active" : ""}" aria-selected="${active}" data-cp-tab="${escapeHtml(cp.id)}">` +
        icon +
        `<span>${escapeHtml(cp.label)}</span>` +
        `<span class="cp-tab-meta">${escapeHtml(cp.progress || "")}</span>` +
        `</button>`
      );
    });

    els.checkpointBar.innerHTML = tabs.join("");
    els.checkpointBar.hidden = false;
  }

  function buildIssueUrl(book, activeBoundary, activeLabel) {
    const title = `[Glossary] ${book.title} (${activeLabel}) - `;
    const body = [
      `Tên sách & mốc hiện tại: ${book.title} - ${activeLabel}`,
      `Ranh giới đang xem: ${activeBoundary}`,
      `Từ vựng / nhân vật bị khựng: `,
      `Vị trí trên Kindle (%): `,
      `Ngữ cảnh ngắn (tránh spoil): `
    ].join("\n");
    const params = new URLSearchParams({
      labels: "glossary-feedback",
      title,
      body
    });
    return `${REPO_ISSUES_NEW}?${params.toString()}`;
  }

  function setupSectionObserver() {
    if (jumpObserver) {
      jumpObserver.disconnect();
      jumpObserver = null;
    }
    const links = Array.from(els.sectionJumps.querySelectorAll(".jump-link"));
    const sections = links
      .map((l) => document.getElementById(l.dataset.section))
      .filter(Boolean);

    if (!("IntersectionObserver" in window) || sections.length === 0) return;

    const setActive = (id) => {
      links.forEach((l) => {
        l.classList.toggle("active", l.dataset.section === id);
      });
    };

    jumpObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: "-90px 0px -60% 0px", threshold: 0.05 }
    );

    sections.forEach((sec) => jumpObserver.observe(sec));
  }

  function renderAlsoMentioned(items) {
    if (!Array.isArray(items) || items.length === 0) return "";
    const parts = items.map((item) => {
      const ipa = item.ipa ? ` <span class="also-mentioned-ipa">${escapeHtml(item.ipa)}</span>` : "";
      return `<strong>${escapeHtml(item.name)}</strong>${ipa} (${item.role})`;
    });
    return (
      `<div class="also-mentioned-box" id="entry-also-mentioned">` +
      `<span class="also-mentioned-label">Cũng xuất hiện ở mở màn:</span>` +
      parts.join(" · ") +
      `</div>`
    );
  }

  function renderBriefingContent(book, cp) {
    const data = cp || book;
    const isNonFiction = book.type === "nonfiction";
    const sec1Title = cp
      ? "Tóm tắt quay lại mạch đọc"
      : isNonFiction
        ? "Bối cảnh & Vấn đề cốt lõi"
        : "Bối cảnh & Tông truyện";
    const sec1En = cp ? "Re-entry Recap" : "";
    const sec3Title = isNonFiction ? "Trục khái niệm & Các phe" : "Dàn nhân vật mở màn";
    const sec3En = cp ? "Checkpoint Cast" : isNonFiction ? "Core Frameworks" : "Starting Cast";
    const sec1Body = cp ? cp.recap : book.context;

    const seriesMarkup =
      !cp && book.series && book.series.recap
        ? `<div class="series-recap-box">` +
          `<div class="series-recap-label">Bối cảnh từ cuốn trước · ${escapeHtml(book.series.previousTitle || book.series.name)}</div>` +
          `<p class="series-recap-text">${book.series.recap}</p>` +
          `</div>`
        : "";

    const glossaryHtml = (data.glossary || [])
      .map((g, idx) => {
        const ipa = g.ipa ? `<span class="entry-ipa">${escapeHtml(g.ipa)}</span>` : "";
        const deferred = g.deferred
          ? `<span class="deferred-tag">Giải thích ngay trong cảnh</span>`
          : "";
        return (
          `<div class="entry-item" id="entry-glossary-${idx}">` +
          `<dt class="entry-term"><span class="entry-term-main">${escapeHtml(g.term)}</span>${ipa}</dt>` +
          `<dd class="entry-def">${deferred}${g.def}</dd>` +
          `</div>`
        );
      })
      .join("");

    const castHtml = (data.cast || [])
      .map((c, idx) => {
        const ipa = c.ipa ? `<span class="entry-ipa">${escapeHtml(c.ipa)}</span>` : "";
        return (
          `<div class="entry-item" id="entry-cast-${idx}">` +
          `<dt class="entry-term"><span class="entry-term-main">${escapeHtml(c.name)}</span>${ipa}</dt>` +
          `<dd class="entry-def">${c.role}</dd>` +
          `</div>`
        );
      })
      .join("");

    const relockHtml = cp
      ? `<div class="cp-relock-wrap">` +
        `<button type="button" class="cp-relock-btn" id="cp-relock-btn" data-book-id="${escapeHtml(book.id)}" data-cp-id="${escapeHtml(cp.id)}">` +
        lockIconSvg(13) +
        `<span>Khóa lại mốc này</span>` +
        `</button></div>`
      : "";

    const firstJump = els.sectionJumps.querySelector('[data-section="sec-01"]');
    if (firstJump) {
      firstJump.textContent = cp ? "Tóm tắt lại" : "Bối cảnh";
    }

    els.briefSheet.innerHTML =
      seriesMarkup +
      `<section class="brief-section" id="sec-01">` +
      `<div class="sec-heading"><h2 class="sec-title">${escapeHtml(sec1Title)}${sec1En ? `<span class="sec-en">(${escapeHtml(sec1En)})</span>` : ""}</h2></div>` +
      `<p class="brief-prose">${sec1Body}</p>` +
      `</section>` +

      `<section class="brief-section" id="sec-02">` +
      `<div class="sec-heading"><h2 class="sec-title">Từ điển thế giới &amp; Ngôn ngữ đặc thù<span class="sec-en">(No-Spoiler Glossary)</span></h2></div>` +
      `<dl class="entry-list">${glossaryHtml}</dl>` +
      `</section>` +

      `<section class="brief-section" id="sec-03">` +
      `<div class="sec-heading"><h2 class="sec-title">${escapeHtml(sec3Title)}<span class="sec-en">(${escapeHtml(sec3En)})</span></h2></div>` +
      `<dl class="entry-list">${castHtml}</dl>` +
      renderAlsoMentioned(data.alsoMentioned) +
      `</section>` +

      `<section class="brief-section" id="sec-04">` +
      `<div class="sec-heading"><h2 class="sec-title">Cách đọc để không bị khựng<span class="sec-en">(Style &amp; Pacing Watchouts)</span></h2></div>` +
      `<ul class="clean-list">${(data.watchouts || []).map((w) => `<li>${w}</li>`).join("")}</ul>` +
      `</section>` +

      `<section class="brief-section" id="sec-05">` +
      `<div class="sec-heading"><h2 class="sec-title">Điểm neo chú ý<span class="sec-en">(What to Watch For)</span></h2></div>` +
      `<ul class="clean-list">${(data.anchors || []).map((a) => `<li>${a}</li>`).join("")}</ul>` +
      `</section>` +
      relockHtml;

    const relockBtn = document.getElementById("cp-relock-btn");
    if (relockBtn) {
      relockBtn.addEventListener("click", () => {
        lockCheckpoint(book.id, cp.id);
        renderQuickMatches();
        showToast("Đã khóa lại mốc đọc này.");
        openBook(book.id, null, cp.id);
      });
    }
  }

  function renderCheckpointGate(book, cp) {
    // Strictly never render checkpoint recap/glossary/cast markup while locked
    els.briefSheet.innerHTML =
      `<div class="checkpoint-gate">` +
      `<div class="gate-icon">${lockIconSvg(20)}</div>` +
      `<h2 class="gate-title">${escapeHtml(cp.label)}</h2>` +
      `<p class="gate-progress">Khóa bảo vệ chống spoil · ${escapeHtml(cp.progress || "")}</p>` +
      `<p class="gate-desc">${escapeHtml(cp.gatePrompt || "Chỉ mở mốc này khi bạn đã đọc tới đúng cảnh mốc trên Kindle.")}</p>` +
      `<div class="gate-actions">` +
      `<button type="button" class="primary-btn" id="gate-confirm-btn">Tôi đã đọc tới mốc này - Mở khóa</button>` +
      `<button type="button" class="ghost-link-btn" id="gate-cancel-btn">Quay lại Mở màn</button>` +
      `</div>` +
      `</div>`;

    document.getElementById("gate-confirm-btn").addEventListener("click", () => {
      unlockCheckpoint(book.id, cp.id);
      renderQuickMatches();
      showToast(`Đã mở khóa mốc ${cp.label}.`);
      openBook(book.id, null, cp.id);
    });

    document.getElementById("gate-cancel-btn").addEventListener("click", () => {
      navigateToBook(book.id, null, null);
    });
  }

  function openBook(bookId, anchorId, cpId) {
    const book = BOOKS.find((b) => b.id === bookId);
    if (!book) {
      openShelf();
      return;
    }

    const cps = Array.isArray(book.checkpoints) ? book.checkpoints : [];
    const activeCp = cpId ? cps.find((c) => c.id === cpId) || null : null;
    const gateLocked = Boolean(activeCp && !isUnlocked(book.id, activeCp.id));

    currentBookId = book.id;
    currentCheckpointId = activeCp ? activeCp.id : null;
    els.shelfView.hidden = true;
    els.readerView.hidden = false;
    document.title = activeCp
      ? `${book.title} (${activeCp.label}) | Pre-read Briefing`
      : `${book.title} | Pre-read Briefing`;

    renderBookSwitcher(book.id);

    const activeBoundary = activeCp ? activeCp.spoilerBoundary : book.spoilerBoundary;
    const activeLabel = activeCp ? activeCp.label : "Mở màn";

    els.readerHeader.innerHTML =
      buildCoverMarkup(book, true) +
      `<div>` +
      `<h1 class="reader-title">${escapeHtml(book.title)}</h1>` +
      `<p class="reader-byline">${formatByline(book)}</p>` +
      `<p class="reader-meta-line">${escapeHtml(book.readTime)} · Cập nhật ${escapeHtml(book.updatedAt || "2026")}</p>` +
      `<p class="reader-boundary-note">${shieldIconSvg()}<span>Ranh giới không spoil: ${escapeHtml(activeBoundary)}</span></p>` +
      `</div>`;

    renderCheckpointBar(book, currentCheckpointId);

    if (gateLocked) {
      els.sectionJumps.hidden = true;
      if (jumpObserver) {
        jumpObserver.disconnect();
        jumpObserver = null;
      }
      renderCheckpointGate(book, activeCp);
    } else {
      els.sectionJumps.hidden = false;
      renderBriefingContent(book, activeCp);
      setupSectionObserver();
    }

    const issueUrl = buildIssueUrl(book, activeBoundary, activeLabel);
    const epubLink = book.epub
      ? `<a class="util-link" href="${escapeHtml(book.epub)}" download>Tải EPUB (Kindle)</a>`
      : "";
    const einkLink = `<a class="util-link" href="books/${escapeHtml(book.id)}.html">Bản E-ink / In PDF</a>`;

    els.readerUtilityBar.innerHTML =
      `<a class="util-link util-link--primary" href="${escapeHtml(issueUrl)}" target="_blank" rel="noopener noreferrer">Bị khựng ở từ nào? Báo bổ sung →</a>` +
      `<div class="util-group">${epubLink}${einkLink}</div>`;

    const idx = BOOKS.findIndex((b) => b.id === book.id);
    const nextBook = BOOKS.length > 1 ? BOOKS[(idx + 1) % BOOKS.length] : null;
    els.readerFooter.innerHTML =
      `<span>Khóa ranh giới: ${escapeHtml(activeBoundary)}</span>` +
      (nextBook
        ? `<button type="button" class="next-book-link" id="next-book-btn" data-next-book="${escapeHtml(nextBook.id)}">Đọc tiếp: ${escapeHtml(nextBook.title)} →</button>`
        : `<span></span>`);

    const nextBtn = document.getElementById("next-book-btn");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        navigateToBook(nextBook.id);
      });
    }

    updateProgress();

    if (!gateLocked && anchorId) {
      requestAnimationFrame(() => {
        const target = document.getElementById(anchorId);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "center" });
          target.classList.add("is-highlighted");
          setTimeout(() => target.classList.remove("is-highlighted"), 2600);
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
      if (!gateLocked) {
        const firstJump = els.sectionJumps.querySelector(".jump-link");
        if (firstJump) {
          els.sectionJumps.querySelectorAll(".jump-link").forEach((l) => l.classList.remove("active"));
          firstJump.classList.add("active");
        }
      }
    }
  }

  function openShelf() {
    currentBookId = null;
    currentCheckpointId = null;
    if (jumpObserver) {
      jumpObserver.disconnect();
      jumpObserver = null;
    }
    els.readerView.hidden = true;
    els.shelfView.hidden = false;
    document.title = "Kệ Sách Pre-read Briefing | Định Hướng 2 Phút Không Spoil";
    renderShelf();
    updateProgress();
  }

  function navigateToBook(bookId, anchorId, cpId) {
    const targetHash = cpId ? `#book/${bookId}/${cpId}` : `#book/${bookId}`;
    if (location.hash === targetHash) {
      openBook(bookId, anchorId, cpId);
    } else {
      window._pendingAnchor = anchorId || null;
      location.hash = targetHash;
    }
  }

  function handleRoute() {
    const raw = (location.hash || "").replace(/^#/, "");
    if (raw.startsWith("book/")) {
      const parts = raw.slice(5).split("/").filter(Boolean);
      const bookId = parts[0];
      const cpId = parts[1] || null;
      const anchor = window._pendingAnchor || null;
      window._pendingAnchor = null;
      openBook(bookId, anchor, cpId);
      return;
    }
    openShelf();
  }

  function updateProgress() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    els.progressBar.style.width = currentBookId ? `${pct.toFixed(1)}%` : "0%";
  }

  /* Request New Book feature */
  function loadRequests() {
    try {
      const raw = localStorage.getItem(STORAGE_REQUESTS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveRequest(entry) {
    const existing = loadRequests();
    const normTitle = normalize(entry.title);
    const deduped = existing.filter((item) => normalize(item.title) !== normTitle);
    const next = [entry, ...deduped].slice(0, 5);
    try {
      localStorage.setItem(STORAGE_REQUESTS, JSON.stringify(next));
    } catch (_) {}
    renderRecentRequests();
  }

  function clearRequests() {
    try {
      localStorage.removeItem(STORAGE_REQUESTS);
    } catch (_) {}
    renderRecentRequests();
  }

  function renderRecentRequests() {
    if (!els.recentRequestsWrap || !els.recentRequestsList) return;
    const items = loadRequests();
    if (items.length === 0) {
      els.recentRequestsWrap.hidden = true;
      els.recentRequestsList.innerHTML = "";
      return;
    }
    els.recentRequestsWrap.hidden = false;
    els.recentRequestsList.innerHTML = items
      .map((item) => {
        const metaParts = [item.author, item.boundary].filter(Boolean);
        const meta = metaParts.length > 0 ? ` · ${escapeHtml(metaParts.join(" · "))}` : "";
        return (
          `<li class="recent-request-item">` +
          `<span><span class="recent-request-title">${escapeHtml(item.title)}</span>${meta}</span>` +
          `<span class="recent-request-date">${escapeHtml(item.date || "")}</span>` +
          `</li>`
        );
      })
      .join("");
  }

  let communityItems = [];
  let communityLoaded = false;

  function getVotedIds() {
    try {
      const raw = localStorage.getItem(STORAGE_VOTED);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function markVoted(id) {
    if (!id) return;
    const list = getVotedIds();
    if (!list.includes(id)) {
      list.push(id);
      try {
        localStorage.setItem(STORAGE_VOTED, JSON.stringify(list.slice(-100)));
      } catch (_) {}
    }
  }

  function renderCommunityWishlist(items) {
    if (!els.wishlistSection || !els.wishlistList) return;
    const publishedIds = new Set(BOOKS.map((b) => b.id));
    const publishedTitles = new Set(BOOKS.map((b) => normalize(b.title)));
    const list = (Array.isArray(items) ? items : []).filter(
      (item) => !publishedIds.has(item.id) && !publishedTitles.has(normalize(item.title || ""))
    );
    if (list.length === 0) {
      els.wishlistSection.hidden = true;
      els.wishlistList.innerHTML = "";
      return;
    }
    const voted = new Set(getVotedIds());
    els.wishlistList.innerHTML = list
      .map((item) => {
        const isVoted = voted.has(item.id);
        const metaParts = [item.author, item.bookType, item.boundary].filter(Boolean);
        const meta = metaParts.join(" · ");
        const count = Number(item.votes) || 1;
        return (
          `<li class="wishlist-item">` +
          `<div class="wishlist-book-info">` +
          `<p class="wishlist-book-title">${escapeHtml(item.title)}</p>` +
          (meta ? `<p class="wishlist-book-meta">${escapeHtml(meta)}</p>` : "") +
          `</div>` +
          `<button type="button" class="vote-btn${isVoted ? " voted" : ""}" data-vote-id="${escapeHtml(item.id)}"${isVoted ? " disabled aria-pressed=\"true\"" : " aria-pressed=\"false\""} aria-label="${isVoted ? "Đã ủng hộ" : "Cộng 1 phiếu ưu tiên cho"} ${escapeHtml(item.title)}">` +
          `<span>${isVoted ? "Đã +1" : "+1"}</span>` +
          `<span class="vote-count">${count}</span>` +
          `</button>` +
          `</li>`
        );
      })
      .join("");
    els.wishlistSection.hidden = false;
  }

  async function loadCommunityRequests() {
    if (!REQUEST_API_BASE || !els.wishlistSection) return;
    try {
      const res = await fetch(`${REQUEST_API_BASE}/api/requests`, { method: "GET" });
      if (!res.ok) return;
      const json = await res.json();
      communityItems = Array.isArray(json.items) ? json.items : [];
      communityLoaded = true;
      renderCommunityWishlist(communityItems);
    } catch (_) {
      // Fail silently when offline or unreachable
    }
  }

  async function voteCommunityRequest(id, btn) {
    if (!id || !btn || btn.disabled) return;
    if (getVotedIds().includes(id)) return;
    btn.disabled = true;
    try {
      const res = await fetch(`${REQUEST_API_BASE}/api/requests/${encodeURIComponent(id)}/vote`, {
        method: "POST"
      });
      if (res.status === 429) {
        btn.disabled = false;
        showToast("Bạn gửi hơi nhanh - vui lòng thử lại sau ít phút.");
        return;
      }
      if (!res.ok) {
        btn.disabled = false;
        showToast("Không thể cộng phiếu lúc này.");
        return;
      }
      const json = await res.json();
      markVoted(id);
      if (json.item) {
        const idx = communityItems.findIndex((x) => x.id === id);
        if (idx >= 0) communityItems[idx] = json.item;
        communityItems.sort((a, b) => (Number(b.votes) || 0) - (Number(a.votes) || 0));
      }
      renderCommunityWishlist(communityItems);
      showToast("Đã cộng 1 phiếu ưu tiên.");
    } catch (_) {
      btn.disabled = false;
      showToast("Không kết nối được máy chủ lúc này.");
    }
  }

  function getRequestFormData() {
    const dateStr = new Date().toISOString().slice(0, 10);
    return {
      title: (els.reqTitle.value || "").trim(),
      author: (els.reqAuthor.value || "").trim(),
      type: (els.reqType.value || "Tiểu thuyết (Fiction)").trim(),
      boundary: (els.reqBoundary.value || "").trim() || "Mở màn (~5% Kindle)",
      notes: (els.reqNotes.value || "").trim(),
      website: els.reqWebsite ? (els.reqWebsite.value || "").trim() : "",
      date: dateStr
    };
  }

  function buildRequestText(data) {
    return [
      `Yêu cầu Pre-read Briefing: ${data.title}`,
      data.author ? `Tác giả: ${data.author}` : null,
      `Thể loại: ${data.type}`,
      `Mốc bắt đầu đọc: ${data.boundary}`,
      data.notes ? `Ghi chú thêm: ${data.notes}` : null
    ]
      .filter(Boolean)
      .join("\n");
  }

  function openRequestDialog(prefillTitle) {
    if (!els.requestDialog) return;
    renderRecentRequests();
    if (prefillTitle) {
      els.reqTitle.value = prefillTitle;
    }
    if (typeof els.requestDialog.showModal === "function") {
      if (!els.requestDialog.open) els.requestDialog.showModal();
    } else {
      els.requestDialog.setAttribute("open", "");
    }
    requestAnimationFrame(() => {
      if (prefillTitle) {
        els.reqAuthor.focus();
      } else {
        els.reqTitle.focus();
      }
    });
  }

  function closeRequestDialog() {
    if (!els.requestDialog) return;
    if (typeof els.requestDialog.close === "function" && els.requestDialog.open) {
      els.requestDialog.close();
    } else {
      els.requestDialog.removeAttribute("open");
    }
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    if (location.protocol !== "https:" && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
      return;
    }
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  function bindEvents() {
    els.themeBtn.addEventListener("click", () => {
      const cur = els.html.getAttribute("data-theme");
      applyTheme(cur === "obsidian" ? "parchment" : "obsidian");
    });

    els.fontDecBtn.addEventListener("click", () => {
      const cur = parseFloat(getComputedStyle(els.html).getPropertyValue("--body-size")) || FONT_DEFAULT;
      applyFontSize(cur - 1);
    });

    els.fontIncBtn.addEventListener("click", () => {
      const cur = parseFloat(getComputedStyle(els.html).getPropertyValue("--body-size")) || FONT_DEFAULT;
      applyFontSize(cur + 1);
    });

    els.filterBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;
      activeGenre = btn.dataset.genre || "Tất cả";
      renderFilters();
      renderShelf();
    });

    els.booksGrid.addEventListener("click", (e) => {
      const card = e.target.closest(".book-entry");
      if (!card) return;
      navigateToBook(card.dataset.bookId);
    });

    els.booksGrid.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const card = e.target.closest(".book-entry");
        if (!card) return;
        e.preventDefault();
        navigateToBook(card.dataset.bookId);
      }
    });

    els.checkpointBar.addEventListener("click", (e) => {
      const tab = e.target.closest(".cp-tab");
      if (!tab || !currentBookId) return;
      const cpId = tab.dataset.cpTab || null;
      navigateToBook(currentBookId, null, cpId);
    });

    els.searchInput.addEventListener("input", () => {
      searchQuery = els.searchInput.value;
      const hasValue = searchQuery.length > 0;
      els.searchClear.hidden = !hasValue;
      els.searchKbd.hidden = hasValue;
      renderQuickMatches();
      if (!currentBookId) {
        renderShelf();
      }
    });

    els.searchClear.addEventListener("click", () => {
      searchQuery = "";
      els.searchInput.value = "";
      els.searchClear.hidden = true;
      els.searchKbd.hidden = false;
      renderQuickMatches();
      if (!currentBookId) renderShelf();
      els.searchInput.focus();
    });

    els.quickMatches.addEventListener("click", (e) => {
      const item = e.target.closest(".quick-match-item");
      if (!item) return;
      const { bookId, cpId, anchor } = item.dataset;
      els.quickMatches.hidden = true;
      navigateToBook(bookId, anchor, cpId || null);
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-dock")) {
        els.quickMatches.hidden = true;
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (els.requestDialog && els.requestDialog.open) return;
        const tag = (document.activeElement || {}).tagName;
        if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
          e.preventDefault();
          els.searchInput.focus();
        }
      } else if (e.key === "Escape") {
        els.quickMatches.hidden = true;
      }
    });

    els.resetFiltersBtn.addEventListener("click", () => {
      activeGenre = "Tất cả";
      searchQuery = "";
      els.searchInput.value = "";
      els.searchClear.hidden = true;
      els.searchKbd.hidden = false;
      renderFilters();
      renderQuickMatches();
      renderShelf();
    });

    if (els.openRequestBtn) {
      els.openRequestBtn.addEventListener("click", () => openRequestDialog(""));
    }

    if (els.footerRequestBtn) {
      els.footerRequestBtn.addEventListener("click", () => openRequestDialog(""));
    }

    if (els.emptyRequestBtn) {
      els.emptyRequestBtn.addEventListener("click", () => openRequestDialog(searchQuery.trim()));
    }

    if (els.closeRequestBtn) {
      els.closeRequestBtn.addEventListener("click", closeRequestDialog);
    }

    if (els.requestDialog) {
      els.requestDialog.addEventListener("click", (e) => {
        if (e.target === els.requestDialog) {
          closeRequestDialog();
        }
      });
    }

    if (els.requestForm) {
      els.requestForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!els.requestForm.reportValidity()) return;
        const data = getRequestFormData();
        const btn = els.submitRequestBtn;
        const originalLabel = btn ? btn.textContent : "";
        if (btn) {
          btn.disabled = true;
          btn.textContent = "Đang gửi...";
        }
        try {
          const res = await fetch(`${REQUEST_API_BASE}/api/requests`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: data.title,
              author: data.author,
              bookType: data.type,
              boundary: data.boundary,
              notes: data.notes,
              website: data.website
            })
          });
          if (res.status === 429) {
            showToast("Bạn gửi hơi nhanh - vui lòng thử lại sau ít phút.");
            return;
          }
          if (!res.ok) {
            showToast("Không gửi được đề xuất lúc này. Hãy thử lại sau.");
            return;
          }
          const json = await res.json();
          saveRequest(data);
          if (json.item && json.item.id) {
            markVoted(json.item.id);
          }
          await loadCommunityRequests();
          els.requestForm.reset();
          closeRequestDialog();
          showToast(
            json.action === "voted"
              ? "Cuốn này đã có trong danh sách - đã cộng thêm 1 phiếu ưu tiên."
              : "Đã gửi đề xuất ẩn danh thành công."
          );
        } catch (_) {
          saveRequest(data);
          showToast("Không kết nối được máy chủ - bạn có thể dùng nút Sao chép yêu cầu.");
        } finally {
          if (btn) {
            btn.disabled = false;
            btn.textContent = originalLabel || "Gửi đề xuất ẩn danh";
          }
        }
      });
    }

    if (els.wishlistList) {
      els.wishlistList.addEventListener("click", (e) => {
        const btn = e.target.closest(".vote-btn");
        if (!btn) return;
        voteCommunityRequest(btn.dataset.voteId, btn);
      });
    }

    if (els.copyRequestBtn) {
      els.copyRequestBtn.addEventListener("click", async () => {
        if (!els.requestForm.reportValidity()) return;
        const data = getRequestFormData();
        const text = buildRequestText(data);
        saveRequest(data);
        try {
          await navigator.clipboard.writeText(text);
          showToast("Đã sao chép yêu cầu đề xuất sách.");
        } catch (_) {
          showToast("Không thể tự sao chép trên trình duyệt này.");
        }
      });
    }

    if (els.clearRequestsBtn) {
      els.clearRequestsBtn.addEventListener("click", () => {
        clearRequests();
        showToast("Đã xóa lịch sử đề xuất trên máy này.");
      });
    }

    els.backBtn.addEventListener("click", () => {
      location.hash = "#shelf";
    });

    if (els.bookSwitcherSelect) {
      els.bookSwitcherSelect.addEventListener("change", (e) => {
        navigateToBook(e.target.value);
      });
    }

    els.copyLinkBtn.addEventListener("click", async () => {
      const url = location.href;
      try {
        await navigator.clipboard.writeText(url);
        showToast("Đã sao chép liên kết bản brief.");
      } catch (_) {
        showToast("Không thể tự sao chép. Hãy copy từ thanh địa chỉ.");
      }
    });

    els.sectionJumps.addEventListener("click", (e) => {
      const link = e.target.closest(".jump-link");
      if (!link) return;
      e.preventDefault();
      const target = document.getElementById(link.dataset.section);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    window.addEventListener("hashchange", handleRoute);
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
  }

  initPreferences();
  renderFilters();
  renderRecentRequests();
  bindEvents();
  handleRoute();
  loadCommunityRequests();
  registerServiceWorker();
})();
