# Kệ Sách Pre-read Briefing

Trang web tĩnh (không cần bước build) lưu trữ các bản định hướng **2 phút, không spoil** trước khi đọc sách tiếng Anh trên Kindle hoặc sách giấy.

- **Live URL:** https://blackcatyfu-ops.github.io/pre-read-briefing/
- **Chủ đề hiện tại:** *Klara and the Sun* (Kazuo Ishiguro), *Dune* (Frank Herbert)
- **Tối ưu đọc nhanh trên điện thoại:** Chế độ **Giấy** (mặc định) và **Đêm**, nút `A-` / `A+`, tìm kiếm tức thì theo thuật ngữ tiếng Anh (nhấn `/`), và liên kết trực tiếp từng cuốn qua `#book/<id>`.

## Cách thêm sách mới (1 commit)

Mở [assets/books.js](assets/books.js) và thêm một object vào mảng `window.PRE_READ_BOOKS`:

```js
{
  id: "slug-sach",
  title: "Tên Sách",
  author: "Tên Tác Giả",
  year: 2024,
  type: "fiction", // hoặc "nonfiction"
  genres: ["Sci-Fi"],
  cover: "assets/covers/slug-sach.webp", // bỏ trống sẽ tự render bìa chữ
  readTime: "~2 phút đọc",
  spoilerBoundary: "Mở màn Chương 1 - 2",
  updatedAt: "2026-12-25",
  teaser: "1 - 2 câu tóm gọn không khí mở màn.",
  context: "2 - 3 dòng bối cảnh (có thể dùng <strong>).",
  glossary: [
    { term: "English Term", def: "Giải thích ngắn gọn không spoil." }
  ],
  cast: [
    { name: "Character Name", role: "Vai trò bề mặt ở chương mở màn." }
  ],
  watchouts: ["Lưu ý giọng kể, cấu trúc hoặc nhịp đọc."],
  anchors: ["Câu hỏi mở để để ý lớp nghĩa ngầm khi đọc."]
}
```

## Quy tắc biên soạn

- Giữ dung lượng **250 - 400 từ** cho mỗi cuốn để đọc xong trong 2 phút.
- Khóa chặt ranh giới mở màn (mặc định khoảng 5% - 8% đầu sách hoặc Chương 1 - 2).
- Dùng gạch nối thường (`-`), tránh em-dash hoặc en-dash.
- Nếu bỏ trường `cover`, kệ sách tự dùng bìa chữ đồng bộ màu nền.
