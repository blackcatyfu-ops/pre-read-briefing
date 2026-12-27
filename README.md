# Kệ Sách Pre-read Briefing (v3)

Trang web tĩnh (vanilla HTML/CSS/JS, không cần bundler) lưu trữ các bản định hướng **2 phút, không spoil** trước khi đọc sách tiếng Anh trên Kindle hoặc sách giấy.

- **Live URL:** https://blackcatyfu-ops.github.io/pre-read-briefing/
- **Kệ hiện tại:** *Klara and the Sun* (Kazuo Ishiguro), *Dune* (Frank Herbert), *Dune Messiah* (Frank Herbert, `Dune Chronicles #2`), *Memoirs of Hadrian* (Marguerite Yourcenar), *Piranesi* (Susanna Clarke), *Project Hail Mary* (Andy Weir)
- **Tính năng v3:**
  - **Ranh giới % Kindle + cảnh mốc** và nhãn `Giải thích ngay trong cảnh` cho thuật ngữ tác giả cố ý giữ lại để giải thích trong cảnh.
  - **Phiên âm IPA** (`/əˈtreɪdiːz/`) tự host offline (`Noto Sans IPA`), không phụ thuộc Google Fonts.
  - **Series Mode & Checkpoint Tabs:** Tóm tắt nối tiếp từ cuốn trước cho tập 2+, và các mốc đọc tiếp theo cấu trúc Part/Book có khóa bảo vệ `Tôi đã đọc tới mốc này - Mở khóa` lưu trong `localStorage` (tìm kiếm nhanh tuyệt đối không đụng vào mốc đang khóa).
  - **Offline PWA, E-ink & Send-to-Kindle:** Service worker network-first (`sw.js`), font self-host toàn bộ trong `assets/fonts/`, bản HTML tĩnh không cần JS tại `books/<id>.html`, và file `assets/epubs/<id>.epub` có trang cảnh báo trước từng mốc đọc tiếp.
  - **Vòng lặp phản hồi:** Nút `Bị khựng ở từ nào? Báo bổ sung` mở sẵn GitHub Issue mẫu gắn nhãn `glossary-feedback`.
  - **Đề xuất sách mới (ẩn danh, không cần đăng nhập):** Nút `Đề xuất sách mới` trên kệ sách (và khi tìm kiếm không có kết quả) gửi trực tiếp yêu cầu ẩn danh tới API Google Cloud Run + Firestore (`api/`). Nếu sách đã có người đề xuất, hệ thống tự động cộng thêm 1 phiếu ưu tiên và hiển thị ngay trong mục **Sách đang được đề xuất** trên trang kệ sách.

## Schema v3 (`assets/books.js`)

Thêm một object vào mảng `window.PRE_READ_BOOKS`:

```js
{
  id: "slug-sach",
  title: "Tên Sách",
  author: "Tên Tác Giả",
  year: 2024,
  type: "fiction", // hoặc "nonfiction"
  genres: ["Sci-Fi"],
  cover: "assets/covers/slug-sach.webp", // bỏ trống sẽ tự render bìa chữ
  epub: "assets/epubs/slug-sach.epub",   // sinh tự động bởi build.mjs
  readTime: "~2 phút đọc",
  spoilerBoundary: "~6% Kindle - Mở màn Part One (tên cảnh mốc)",
  updatedAt: "2026-12-25",
  teaser: "Câu giới thiệu không khí trên thẻ sách (khác với context).",
  series: { // tùy chọn cho sách nối tiếp (cuốn 2+)
    name: "Series Name",
    bookNumber: 2,
    previousTitle: "Book 1 (Year)",
    recap: "2 - 3 câu tóm tắt bối cảnh cuốn trước."
  },
  context: "2 - 3 dòng bối cảnh mở màn.",
  glossary: [
    { term: "English Term", ipa: "/ɪɡˈzæmpəl/", def: "Giải thích ngắn.", deferred: false }
  ],
  cast: [
    { name: "Character Name", ipa: "/neɪm/", role: "Vai trò bề mặt tại mốc." }
  ],
  alsoMentioned: [ // tùy chọn khi mở màn đông nhân vật
    { name: "Minor Name", ipa: "/neɪm/", role: "vai trò ngắn" }
  ],
  watchouts: ["Lưu ý giọng kể, cấu trúc hoặc nhịp đọc."],
  anchors: ["Câu hỏi mở không dẫn dụ twist."],
  checkpoints: [ // tùy chọn theo cấu trúc Part/Book tự nhiên
    {
      id: "part-two",
      label: "Part Two",
      progress: "~20% Kindle",
      spoilerBoundary: "~20% Kindle - Trang tiêu đề Part Two",
      gatePrompt: "Chỉ mở khi đã đọc xong Part One.",
      recap: "Tóm tắt quay lại mạch đọc (chỉ sự kiện trước mốc).",
      glossary: [],
      cast: [],
      watchouts: [],
      anchors: []
    }
  ]
}
```

## Build & Kiểm tra

```bash
node scripts/build.mjs      # Sinh books/*.html, assets/epubs/*.epub, <noscript>, sw.js
node scripts/validate.mjs   # Kiểm tra schema, % Kindle, word count, trùng lặp, IPA, dash, EPUB, SW
```

## Quy tắc biên soạn

- Mỗi bản mở màn hoặc mốc đọc tiếp giữ khoảng **250 - 400 từ** (validator chấp nhận `220 - 430`) để đọc xong trong 2 phút.
- Luôn dùng `% Kindle` kèm cảnh mốc có thể tìm thấy; không dùng số trang sách in (`trang 1 - 25`).
- Không lặp lại cùng một thực thể ở cả `glossary` lẫn `cast`.
- Chỉ dùng gạch nối thường (`-`), tuyệt đối tránh em-dash hoặc en-dash.
