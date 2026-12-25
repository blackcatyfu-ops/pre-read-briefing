// Pre-read Briefing Bookshelf Catalog
// Thêm sách mới: copy 1 object trong mảng PRE_READ_BOOKS, giữ nguyên cấu trúc 5 mục.
// Quy tắc biên soạn: 250 - 400 từ/cuốn, khóa ranh giới mở màn (không spoil), chỉ dùng gạch nối thường "-".

window.PRE_READ_BOOKS = [
  {
    id: "klara-and-the-sun",
    title: "Klara and the Sun",
    author: "Kazuo Ishiguro",
    year: 2021,
    type: "fiction",
    genres: ["Văn học", "Sci-Fi"],
    cover: "assets/covers/klara-and-the-sun.webp",
    readTime: "~2 phút đọc",
    spoilerBoundary: "Mở màn Part One (Cửa tiệm AF, trang 1 - 25)",
    updatedAt: "2026-12-25",
    teaser: "Một tiệm bán robot nhìn qua khung kính nắng. Giọng kể tĩnh lặng, tinh khôi nhưng ẩn sâu là khoảng cách giai cấp rõ rệt.",
    context: "Đô thị Mỹ tương lai gần, mở màn qua khung kính một tiệm bán robot. Giọng kể tĩnh lặng, tinh khôi nhưng ẩn dưới là khoảng cách giai cấp rõ rệt.",
    glossary: [
      {
        term: "AF (Artificial Friend)",
        def: "Robot bầu bạn chạy năng lượng mặt trời cho trẻ em gia đình khá giả."
      },
      {
        term: "B2 / B3",
        def: "Đời mẫu AF; <strong>Klara</strong> thuộc <strong>B2</strong>, <strong>B3</strong> là thế hệ mới hơn."
      },
      {
        term: "The Sun & \"nourishment\"",
        def: "Mặt trời viết hoa, gọi <strong>\"he\"</strong>; nắng là <strong>\"nourishment\"</strong> (dưỡng chất nuôi sống)."
      },
      {
        term: "Manager",
        def: "Cách Klara gọi tên riêng bà quản lý tiệm."
      },
      {
        term: "Window / Mid-store / Alcove",
        def: "Vị trí trưng bày; ra cửa sổ trước dễ được khách chọn mua nhất."
      },
      {
        term: "Cootings Machine",
        def: "Máy thi công ngoài đường xả khói đen che nắng."
      },
      {
        term: "Beggar Man / Coffee Cup Lady / Raincoat Man / RPO Building",
        def: "Nhãn Klara tự đặt cho người qua đường và tòa nhà đối diện."
      }
    ],
    cast: [
      {
        name: "Klara",
        role: "Người kể, B2 trầm tính, ham quan sát chi tiết nhỏ."
      },
      {
        name: "Rosa",
        role: "AF đời B2 đứng cạnh Klara, hiền và ít tò mò hơn."
      },
      {
        name: "Manager",
        role: "Chủ tiệm nghiêm khắc, tinh ý, sớm thấy Klara khác biệt."
      },
      {
        name: "Josie",
        role: "Cô bé 14 tuổi rưỡi dáng gầy, bước chậm; hứa quay lại đón Klara."
      },
      {
        name: "The Mother (Chrissie)",
        role: "Mẹ Josie, bận rộn, ánh mắt căng thẳng sau vẻ lịch sự."
      }
    ],
    watchouts: [
      "<strong>Điểm nhìn AI ngây thơ:</strong> Khi quá tải, Klara thấy cảnh tách thành ô hình học (<code class=\"term-ref\">boxes</code>).",
      "<strong>Worldbuilding gián tiếp:</strong> Luật xã hội chỉ rò rỉ qua lời thoại thoáng qua của người lớn và AF.",
      "<strong>Nhịp đọc:</strong> Part One trong tiệm khá tĩnh; nhịp mở rộng từ Part Two."
    ],
    anchors: [
      "Khoảng vênh giữa cách Klara hiểu ngây thơ và ẩn ý thực tế của người lớn.",
      "Cách Klara dựng niềm tin riêng quanh <strong>the Sun</strong> như một tôn giáo nhỏ.",
      "Phân tầng giai cấp giữa người ngoài kính và khách bước vào tiệm."
    ]
  },
  {
    id: "dune",
    title: "Dune",
    author: "Frank Herbert",
    year: 1965,
    type: "fiction",
    genres: ["Sci-Fi"],
    cover: "assets/covers/dune.webp",
    readTime: "~2 phút đọc",
    spoilerBoundary: "Mở màn Book One: Dune (Chương 1 - 2 tại Caladan)",
    updatedAt: "2026-12-25",
    teaser: "Nhà Atreides rời hành tinh biển Caladan sang sa mạc Arrakis. Không khí trang trọng, nghi kỵ và đậm tính chính trị cung đình.",
    context: "Tương lai phong kiến liên hành tinh: nhà <strong>Atreides</strong> rời hành tinh biển <strong>Caladan</strong> tiếp quản sa mạc <strong>Arrakis</strong>. Không khí mở màn trang trọng, đầy nghi kỵ chính trị.",
    glossary: [
      {
        term: "Arrakis (Dune) / Caladan",
        def: "Quê nhà trù phú nước mưa đối lập hành tinh cát khô cằn."
      },
      {
        term: "Melange (the spice)",
        def: "Hương dược quý hiếm chỉ có tại Arrakis, lõi kinh tế đế chế."
      },
      {
        term: "Bene Gesserit / Reverend Mother",
        def: "Hội kín nữ tu luyện tâm trí phi thường, thao túng hậu trường."
      },
      {
        term: "Gom Jabbar",
        def: "Kim tẩm độc dùng thử xem lý trí hay bản năng làm chủ con người."
      },
      {
        term: "Kwisatz Haderach",
        def: "Danh xưng cá thể nam tâm trí vượt trội mà hội đang tìm."
      },
      {
        term: "The Voice",
        def: "Kỹ thuật điều khiển giọng nói khiến người nghe phải tuân lệnh."
      },
      {
        term: "Mentat / Landsraad / CHOAM",
        def: "<strong>\"Máy tính người\"</strong>, Hội đồng Đại Gia tộc, và liên minh thương mại."
      },
      {
        term: "Fremen",
        def: "Cư dân bản địa bí ẩn sâu trong sa mạc Arrakis."
      }
    ],
    cast: [
      {
        name: "Paul Atreides",
        role: "Công tử 15 tuổi, điềm tĩnh, hay mơ về sa mạc."
      },
      {
        name: "Lady Jessica",
        role: "Mẹ Paul, thành viên Bene Gesserit sắc sảo và kiềm chế."
      },
      {
        name: "Reverend Mother Gaius Helen Mohiam",
        role: "Nữ tu tối cao đến Caladan sát hạch Paul."
      },
      {
        name: "Duke Leto Atreides",
        role: "Công tước cha Paul, lo điều phối cuộc di dời sang Arrakis."
      },
      {
        name: "Baron Vladimir Harkonnen (cùng Feyd-Rautha & Piter de Vries)",
        role: "Kẻ thù truyền kiếp từng nắm Arrakis suốt 80 năm."
      }
    ],
    watchouts: [
      "<strong>Epigraph đầu chương:</strong> Đoạn trích của <strong>Princess Irulan</strong> về <strong>Muad'Dib</strong> là lối dẫn bi kịch cổ điển, không phải đọc sai thứ tự.",
      "<strong>Chữ in nghiêng:</strong> Tác giả chuyển điểm nhìn toàn tri rất nhanh; đoạn <em>in nghiêng</em> là suy nghĩ thầm của nhân vật.",
      "<strong>50 trang đầu dày thuật ngữ:</strong> Đừng mở sớm <code class=\"term-ref\">Terminology of the Imperium</code> cuối Kindle vì dễ dính tiết lộ. Nhịp truyện tăng tốc khi đến <strong>Arrakis</strong>."
    ],
    anchors: [
      "Giằng co giữa ý chí tự do và kế hoạch chọn lọc huyết thống nhiều thế hệ.",
      "Môi trường sinh thái (nước vs. cát) định hình văn hóa và quyền lực.",
      "Khoảng lệch giữa lời ngoại giao bề nổi và toan tính <em>in nghiêng</em> bên dưới."
    ]
  }
];
