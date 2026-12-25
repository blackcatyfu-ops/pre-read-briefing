(function () {
  "use strict";

  const BOOKS = Array.isArray(window.PRE_READ_BOOKS) ? window.PRE_READ_BOOKS : [];
  const STORAGE_THEME = "prb-theme";
  const STORAGE_FONT = "prb-font-size";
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
    resetFiltersBtn: document.getElementById("reset-filters-btn"),
    readerView: document.getElementById("reader-view"),
    backBtn: document.getElementById("back-to-shelf-btn"),
    bookSwitcher: document.getElementById("book-switcher"),
    copyLinkBtn: document.getElementById("copy-link-btn"),
    readerHeader: document.getElementById("reader-header"),
    briefSheet: document.getElementById("brief-sheet"),
    readerFooter: document.getElementById("reader-footer"),
    sectionJumps: document.getElementById("section-jumps"),
    toast: document.getElementById("toast")
  };

  let activeGenre = "Tất cả";
  let searchQuery = "";
  let currentBookId = null;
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
    }, 2200);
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
      `<span class="cover-fallback-kicker">${escapeHtml((book.genres || [])[0] || "Book")}</span>` +
      `<span class="cover-fallback-title">${escapeHtml(book.title)}</span>` +
      `<span class="cover-fallback-author">${escapeHtml(book.author)}</span>` +
      `</div>` +
      `</div>`
    );
  }

  function shieldIconSvg() {
    return `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3 4.5 6.2v5.4c0 4.6 3.2 8.2 7.5 9.4 4.3-1.2 7.5-4.8 7.5-9.4V6.2L12 3Z" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="m9 12.2 2 2 4-4.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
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
        return `<button type="button" id="${escapeHtml(id)}" class="filter-btn${isActive ? " active" : ""}" data-genre="${escapeHtml(g)}" aria-pressed="${isActive}">${escapeHtml(g)}</button>`;
      })
      .join("");
  }

  function getFilteredBooks() {
    const q = normalize(searchQuery);
    return BOOKS.filter((book) => {
      const matchesGenre = activeGenre === "Tất cả" || (book.genres || []).includes(activeGenre);
      if (!matchesGenre) return false;
      if (!q) return true;
      const haystack = normalize(
        [
          book.title,
          book.author,
          book.teaser,
          book.context,
          ...(book.genres || []),
          ...(book.glossary || []).map((g) => g.term + " " + g.def),
          ...(book.cast || []).map((c) => c.name + " " + c.role)
        ].join(" ")
      );
      return haystack.includes(q);
    });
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
        const tags = (book.genres || []).map((t) => escapeHtml(t)).join(" · ");
        return (
          `<article class="book-entry" tabindex="0" role="link" data-book-id="${escapeHtml(book.id)}" id="card-${escapeHtml(book.id)}" aria-label="Mở bản brief ${escapeHtml(book.title)} của ${escapeHtml(book.author)}">` +
          buildCoverMarkup(book, false) +
          `<div class="book-meta-col">` +
          `<div class="book-tags">${tags} · ${escapeHtml(book.year)}</div>` +
          `<h2 class="book-title">${escapeHtml(book.title)}</h2>` +
          `<p class="book-author">${escapeHtml(book.author)}</p>` +
          `<p class="book-teaser">${escapeHtml(book.teaser)}</p>` +
          `<div class="book-facts">` +
          `<span class="spoiler-badge">${shieldIconSvg()}<span>${escapeHtml(book.spoilerBoundary)}</span></span>` +
          `<div class="book-bottom-row">` +
          `<span class="book-readtime">${escapeHtml(book.readTime)}</span>` +
          `<span class="book-cta">Đọc bản brief <span class="book-cta-arrow" aria-hidden="true">→</span></span>` +
          `</div>` +
          `</div>` +
          `</div>` +
          `</article>`
        );
      })
      .join("");
  }

  function findQuickMatches(query) {
    const q = normalize(query);
    if (q.length < 2) return [];
    const results = [];

    BOOKS.forEach((book) => {
      (book.glossary || []).forEach((item, idx) => {
        const hay = normalize(item.term + " " + item.def);
        if (hay.includes(q)) {
          results.push({
            bookId: book.id,
            bookTitle: book.title,
            kind: "glossary",
            anchorId: `entry-glossary-${idx}`,
            label: item.term,
            desc: stripHtml(item.def)
          });
        }
      });
      (book.cast || []).forEach((item, idx) => {
        const hay = normalize(item.name + " " + item.role);
        if (hay.includes(q)) {
          results.push({
            bookId: book.id,
            bookTitle: book.title,
            kind: "cast",
            anchorId: `entry-cast-${idx}`,
            label: item.name,
            desc: stripHtml(item.role)
          });
        }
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
      els.quickMatches.innerHTML = `<div class="quick-match-empty">Không có thuật ngữ hoặc nhân vật nào khớp với "${escapeHtml(trimmed)}".</div>`;
      els.quickMatches.hidden = false;
      return;
    }

    els.quickMatches.innerHTML =
      `<div class="quick-matches-head">Khớp nhanh ${matches.length} mục từ điển &amp; nhân vật</div>` +
      matches
        .map(
          (m) =>
            `<button type="button" class="quick-match-item" data-book-id="${escapeHtml(m.bookId)}" data-anchor="${escapeHtml(m.anchorId)}">` +
            `<div class="qm-top">` +
            `<span class="qm-term">${escapeHtml(m.label)}</span>` +
            `<span class="qm-book">${escapeHtml(m.bookTitle)} · ${m.kind === "glossary" ? "Từ điển" : "Nhân vật"}</span>` +
            `</div>` +
            `<span class="qm-desc">${escapeHtml(m.desc)}</span>` +
            `</button>`
        )
        .join("");
    els.quickMatches.hidden = false;
  }

  function renderBookSwitcher(activeId) {
    els.bookSwitcher.innerHTML = BOOKS.map((b) => {
      const active = b.id === activeId;
      return `<button type="button" class="switch-btn${active ? " active" : ""}" data-switch-book="${escapeHtml(b.id)}" aria-current="${active ? "page" : "false"}">${escapeHtml(b.title)}</button>`;
    }).join("");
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

  function openBook(bookId, anchorId) {
    const book = BOOKS.find((b) => b.id === bookId);
    if (!book) {
      openShelf();
      return;
    }

    currentBookId = book.id;
    els.shelfView.hidden = true;
    els.readerView.hidden = false;
    document.title = `${book.title} | Pre-read Briefing`;

    renderBookSwitcher(book.id);

    const isNonFiction = book.type === "nonfiction";
    const sec1Title = isNonFiction ? "Bối cảnh & Vấn đề cốt lõi" : "Bối cảnh & Tông truyện";
    const sec3Title = isNonFiction ? "Trục khái niệm & Các phe" : "Dàn nhân vật mở màn";

    els.readerHeader.innerHTML =
      buildCoverMarkup(book, true) +
      `<div>` +
      `<p class="reader-kicker">${escapeHtml((book.genres || []).join(" · "))} · ${escapeHtml(book.year)}</p>` +
      `<h2 class="reader-title">${escapeHtml(book.title)}</h2>` +
      `<p class="reader-author">${escapeHtml(book.author)}</p>` +
      `<div class="reader-meta-line">` +
      `<span>${escapeHtml(book.readTime)}</span>` +
      `<span>Cập nhật: ${escapeHtml(book.updatedAt || "2026")}</span>` +
      `</div>` +
      `<p class="reader-boundary-note">${shieldIconSvg()}<span>Ranh giới không spoil: ${escapeHtml(book.spoilerBoundary)}</span></p>` +
      `</div>`;

    els.briefSheet.innerHTML =
      `<section class="brief-section" id="sec-01">` +
      `<div class="sec-heading"><span class="sec-num">01</span><h3 class="sec-title">${escapeHtml(sec1Title)}</h3></div>` +
      `<p class="brief-prose">${book.context}</p>` +
      `</section>` +

      `<section class="brief-section" id="sec-02">` +
      `<div class="sec-heading"><span class="sec-num">02</span><h3 class="sec-title">Từ điển thế giới &amp; Ngôn ngữ đặc thù<span class="sec-en">(No-Spoiler Glossary)</span></h3></div>` +
      `<dl class="entry-list">` +
      (book.glossary || [])
        .map(
          (g, idx) =>
            `<div class="entry-item" id="entry-glossary-${idx}">` +
            `<dt class="entry-term">${escapeHtml(g.term)}</dt>` +
            `<dd class="entry-def">${g.def}</dd>` +
            `</div>`
        )
        .join("") +
      `</dl>` +
      `</section>` +

      `<section class="brief-section" id="sec-03">` +
      `<div class="sec-heading"><span class="sec-num">03</span><h3 class="sec-title">${escapeHtml(sec3Title)}<span class="sec-en">(${isNonFiction ? "Core Frameworks" : "Starting Cast"})</span></h3></div>` +
      `<dl class="entry-list">` +
      (book.cast || [])
        .map(
          (c, idx) =>
            `<div class="entry-item" id="entry-cast-${idx}">` +
            `<dt class="entry-term">${escapeHtml(c.name)}</dt>` +
            `<dd class="entry-def">${c.role}</dd>` +
            `</div>`
        )
        .join("") +
      `</dl>` +
      `</section>` +

      `<section class="brief-section" id="sec-04">` +
      `<div class="sec-heading"><span class="sec-num">04</span><h3 class="sec-title">Cách đọc để không bị khựng<span class="sec-en">(Style &amp; Pacing Watchouts)</span></h3></div>` +
      `<ul class="clean-list">` +
      (book.watchouts || []).map((w) => `<li>${w}</li>`).join("") +
      `</ul>` +
      `</section>` +

      `<section class="brief-section" id="sec-05">` +
      `<div class="sec-heading"><span class="sec-num">05</span><h3 class="sec-title">Điểm neo chú ý<span class="sec-en">(What to Watch For)</span></h3></div>` +
      `<ul class="clean-list">` +
      (book.anchors || []).map((a) => `<li>${a}</li>`).join("") +
      `</ul>` +
      `</section>`;

    const idx = BOOKS.findIndex((b) => b.id === book.id);
    const nextBook = BOOKS.length > 1 ? BOOKS[(idx + 1) % BOOKS.length] : null;
    els.readerFooter.innerHTML =
      `<span>Khóa ranh giới: ${escapeHtml(book.spoilerBoundary)}</span>` +
      (nextBook
        ? `<button type="button" class="next-book-link" id="next-book-btn" data-next-book="${escapeHtml(nextBook.id)}">Đọc tiếp: ${escapeHtml(nextBook.title)} →</button>`
        : `<span></span>`);

    const nextBtn = document.getElementById("next-book-btn");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        navigateToBook(nextBook.id);
      });
    }

    setupSectionObserver();
    updateProgress();

    if (anchorId) {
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
      const firstJump = els.sectionJumps.querySelector(".jump-link");
      if (firstJump) {
        els.sectionJumps.querySelectorAll(".jump-link").forEach((l) => l.classList.remove("active"));
        firstJump.classList.add("active");
      }
    }
  }

  function openShelf() {
    currentBookId = null;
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

  function navigateToBook(bookId, anchorId) {
    const targetHash = `#book/${bookId}`;
    if (location.hash === targetHash) {
      openBook(bookId, anchorId);
    } else {
      window._pendingAnchor = anchorId || null;
      location.hash = targetHash;
    }
  }

  function handleRoute() {
    const raw = (location.hash || "").replace(/^#/, "");
    if (raw.startsWith("book/")) {
      const bookId = raw.slice(5).split("/")[0];
      const anchor = window._pendingAnchor || null;
      window._pendingAnchor = null;
      openBook(bookId, anchor);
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
      const { bookId, anchor } = item.dataset;
      els.quickMatches.hidden = true;
      navigateToBook(bookId, anchor);
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-dock")) {
        els.quickMatches.hidden = true;
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = (document.activeElement || {}).tagName;
        if (tag !== "INPUT" && tag !== "TEXTAREA") {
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

    els.backBtn.addEventListener("click", () => {
      location.hash = "#shelf";
    });

    els.bookSwitcher.addEventListener("click", (e) => {
      const btn = e.target.closest(".switch-btn");
      if (!btn) return;
      navigateToBook(btn.dataset.switchBook);
    });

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
  bindEvents();
  handleRoute();
})();
