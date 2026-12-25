// Pre-read Briefing Bookshelf Catalog (v3 schema)
// Quy tac bien soan: 250 - 400 tu/ban (validator: 220 - 430), khoa ranh gioi bang % Kindle + canh moc.
// Ho tro truong tuy chon: epub, series, ipa, deferred, alsoMentioned, checkpoints[].
// Chi dung gach noi thuong "-", tuyet doi khong dung em-dash hay en-dash.

window.PRE_READ_BOOKS = [
  {
    id: "klara-and-the-sun",
    title: "Klara and the Sun",
    author: "Kazuo Ishiguro",
    year: 2021,
    type: "fiction",
    genres: ["Văn học", "Sci-Fi"],
    cover: "assets/covers/klara-and-the-sun.webp",
    epub: "assets/epubs/klara-and-the-sun.epub",
    readTime: "~2 phút đọc",
    spoilerBoundary: "~6% Kindle - Đầu Part One (trong cửa tiệm AF tới lần đầu Josie hẹn quay lại)",
    updatedAt: "2026-12-25",
    teaser: "Một mùa nắng ấm lặng lẽ nhìn qua ô cửa kính đô thị, nơi một người bạn máy nhỏ học cách đọc thế giới con người bằng đôi mắt tò mò.",
    context: "Đô thị Mỹ tương lai gần, kể từ góc nhìn của một robot bầu bạn ngồi sau kính tiệm. Giọng văn bình thản, trong trẻo và tiết chế, nhưng thoáng hiện nét phân hóa xã hội ngay ngoài vỉa hè.",
    glossary: [
      {
        term: "AF (Artificial Friend)",
        def: "Robot bầu bạn chạy năng lượng mặt trời dành cho trẻ em gia đình khá giả."
      },
      {
        term: "B2",
        def: "Dòng mẫu AF của <strong>Klara</strong> và <strong>Rosa</strong>; các số đời khác sẽ xuất hiện dần trong tiệm."
      },
      {
        term: "The Sun & \"nourishment\"",
        def: "Mặt trời được viết hoa, gọi bằng <strong>\"he\"</strong>; ánh nắng là <strong>\"nourishment\"</strong> (nguồn dưỡng chất)."
      },
      {
        term: "Window / Mid-store / Alcove",
        def: "Thứ tự chỗ đứng trưng bày; AF được ra sát cửa kính trước dễ có khách chọn hơn."
      },
      {
        term: "Danh xưng viết hoa",
        def: "Klara đặt nhãn riêng viết hoa cho người và vật quanh mình như <strong>Boy AF Rex</strong>, <strong>Beggar Man</strong>, <strong>Coffee Cup Lady</strong>, <strong>Raincoat Man</strong>, <strong>RPO Building</strong>."
      }
    ],
    cast: [
      {
        name: "Klara",
        role: "Người kể chuyện, AF đời B2 trầm tính và rất để tâm tới chi tiết nhỏ."
      },
      {
        name: "Rosa",
        role: "AF đời B2 đứng cạnh Klara, hiền lành và ít tò mò hơn."
      },
      {
        name: "Manager",
        role: "Bà chủ tiệm nghiêm khắc, tinh ý, giữ kỷ luật trưng bày trong tiệm."
      },
      {
        name: "Josie",
        role: "Cô bé ngoài 14 tuổi dáng gầy, bước chậm, hứa sẽ quay lại đón Klara."
      },
      {
        name: "The Mother",
        role: "Mẹ Josie, vẻ ngoài lịch sự nhưng ánh mắt luôn căng thẳng và thận trọng."
      }
    ],
    watchouts: [
      "<strong>Điểm nhìn AI ngây thơ:</strong> Khi quá tải thông tin, Klara nhìn cảnh vật tách thành các ô hình học (<code class=\"term-ref\">boxes</code>).",
      "<strong>Worldbuilding kín đáo:</strong> Luật lệ xã hội không được giảng giải mà chỉ rò rỉ qua lời thoại thoáng qua.",
      "<strong>Nhịp đọc:</strong> Part One trong tiệm trôi chậm và tĩnh; bối cảnh mở rộng dần từ Part Two."
    ],
    anchors: [
      "Khoảng vênh giữa cách Klara mô tả nghĩa đen và ẩn ý thật sau lời nói của người lớn.",
      "Cách Klara dùng chữ viết hoa, đại từ <strong>\"he\"</strong> và từ <strong>\"nourishment\"</strong> mỗi khi nhắc tới <strong>the Sun</strong>.",
      "Ranh giới vô hình giữa những người đi bộ ngoài mặt kính và khách bước vào tiệm."
    ],
    checkpoints: [
      {
        id: "part-two",
        label: "Part Two",
        progress: "~19% Kindle",
        spoilerBoundary: "~19% Kindle - Trang tiêu đề Part Two (Klara vừa chuyển về sống tại nhà Josie)",
        gatePrompt: "Mốc này chỉ dành cho người đã đọc xong Part One (đoạn rời cửa tiệm AF) và vừa lật sang trang tiêu đề Part Two.",
        recap: "Giữ đúng lời hứa, <strong>Josie</strong> quay lại chọn <strong>Klara</strong> thay vì một mẫu <strong>B3</strong> mới hơn. Sau màn thử thách quan sát ngắn của <strong>the Mother</strong>, Klara rời không gian trật tự của cửa tiệm để bước vào ngôi nhà riêng của gia đình Josie.",
        glossary: [
          {
            term: "The Island",
            def: "Bàn đảo lớn giữa căn bếp, nơi Klara lấy làm điểm tựa để ghi nhớ bố cục ngôi nhà mới."
          },
          {
            term: "Interaction meeting",
            def: "Buổi gặp mặt có sắp xếp giữa các thiếu niên học tại nhà để rèn kỹ năng giao tiếp nhóm."
          },
          {
            term: "Oblong / picture-frame",
            def: "Cách Klara mô tả màn hình học tập cầm tay và ô khung nhìn ra cánh đồng ngoài cửa sổ."
          }
        ],
        cast: [
          {
            name: "Melania Housekeeper",
            role: "Người giúp việc sống trong nhà, nói tiếng Anh gãy gọn và giữ thái độ cảnh giác với AF mới."
          },
          {
            name: "Rick",
            role: "Cậu bạn thân sống nhà kế bên, hay tự lắp ráp thiết bị cơ khí nhỏ và gắn bó với Josie."
          },
          {
            name: "Miss Helen",
            role: "Mẹ của Rick, người phụ nữ điềm tĩnh sống khép kín trong căn nhà cạnh cánh đồng."
          }
        ],
        watchouts: [
          "<strong>Thay đổi không gian:</strong> Nhà riêng không ngăn nắp cố định như cửa tiệm; nhiều chi tiết đồ đạc và quy tắc giao tiếp được nhắc rời rạc.",
          "<strong>Giọng thoại của Melania:</strong> Câu thoại ngắn và tỉnh lược chủ ngữ tạo nhịp rất đặc trưng, đừng dừng lại sửa ngữ pháp khi đọc."
        ],
        anchors: [
          "Sự khác biệt giữa cách Klara đọc cảm xúc ở nhà so với lúc chỉ đứng sau kính cửa tiệm.",
          "Cách các nhân vật người lớn nhắc đến lịch học và những buổi gặp của nhóm bạn Josie.",
          "Cách Klara mở rộng bản đồ không gian từ gian bếp sang khu vườn và cánh đồng bên ngoài."
        ]
      },
      {
        id: "part-four",
        label: "Part Four",
        progress: "~55% Kindle",
        spoilerBoundary: "~55% Kindle - Trang tiêu đề Part Four (chuyến lên thành phố tại Friend's Apartment)",
        gatePrompt: "Mốc này dành cho người đã đọc xong Part Three và vừa mở trang tiêu đề Part Four khi gia đình Josie có mặt tại căn hộ trong thành phố.",
        recap: "Sau thời gian sống ở vùng quê cùng buổi gặp <strong>interaction meeting</strong> và chuyến dã ngoại tới <strong>Morgan's Falls</strong>, sức khỏe của Josie bắt đầu trở nặng rõ rệt trong <strong>Part Three</strong>. Lên thành phố lần này, cả nhà tạm nghỉ tại căn hộ mượn của một người bạn.",
        glossary: [
          {
            term: "Friend's Apartment",
            def: "Căn hộ phố nơi Klara, Josie và the Mother tạm ở để chờ cuộc hẹn tại thành phố."
          },
          {
            term: "Triple window",
            def: "Ô cửa kính ba khoang ở căn hộ phố, vị trí Klara đứng quan sát đường xá và taxi bên dưới."
          },
          {
            term: "Mr Capaldi's studio",
            def: "Xưởng riêng ở phố nơi gia đình Josie tới theo lịch hẹn trong chuyến đi thành phố."
          }
        ],
        cast: [
          {
            name: "The Father",
            role: "Cha của Josie, sống riêng ở thành phố, xuất hiện lịch thiệp nhưng dè dặt với không khí gia đình."
          },
          {
            name: "Mr Capaldi",
            role: "Người được the Mother thuê thực hiện một dự án chân dung riêng cho Josie tại xưởng làm việc ở phố."
          }
        ],
        watchouts: [
          "<strong>Đổi nhịp không gian:</strong> Sau vùng đồng quê rộng và tĩnh ở hai Part trước, bối cảnh quay lại nhịp phố xá chật hẹp, nhiều chi tiết cửa kính và giao thông.",
          "<strong>Khoảng lặng đối thoại:</strong> Nhiều câu nói bị bỏ lửng hoặc đổi chủ đề đột ngột; cứ giữ mạch đọc vì các mảnh sẽ tự ghép lại trong cùng Part.",
          "<strong>Khung nhìn quen thuộc:</strong> Tác giả liên tục đặt Klara cạnh các ô cửa để đối chiếu không gian mới với thời còn ở cửa tiệm."
        ],
        anchors: [
          "Cách đối thoại ngắn gọn giữa the Father và the Mother so với sự dè dặt thường ngày ở vùng quê.",
          "Cách Klara quan sát lại đường phố đô thị đông đúc sau thời gian dài sống cạnh cánh đồng.",
          "Sự thay đổi trong cách Josie và Klara trò chuyện khi bước ra khỏi thói quen ở nhà."
        ]
      }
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
    epub: "assets/epubs/dune.epub",
    readTime: "~2 phút đọc",
    spoilerBoundary: "~5% Kindle - Đầu Book One: Dune (2 đoạn đầu mở bằng epigraph của Irulan tại Caladan và Giedi Prime, trước chuyến bay sang Arrakis)",
    updatedAt: "2026-12-25",
    teaser: "Mùi mưa mặn của Caladan sắp nhường chỗ cho biển cát không khoan nhượng. Cung đình liên hành tinh thì thầm bên dưới từng lời ngoại giao.",
    context: "Thế giới phong kiến tương lai xa: nhà <strong>Atreides</strong> rời hành tinh biển <strong>Caladan</strong> tiếp quản sa mạc <strong>Arrakis</strong>. Nhịp mở màn trang trọng, đầy nghi kỵ chính trị.",
    glossary: [
      {
        term: "Arrakis (Dune) / Caladan",
        ipa: "/əˈrækɪs/ · /ˈkælədæn/",
        def: "Hành tinh cát đối lập quê nhà nước mưa của nhà Atreides."
      },
      {
        term: "Melange (the spice)",
        ipa: "/meɪˈlɑːnʒ/",
        def: "Hương dược chỉ có tại Arrakis, lõi kinh tế đế chế."
      },
      {
        term: "Bene Gesserit",
        ipa: "/ˈbɛni ˈdʒɛzərɪt/",
        def: "Hội nữ tu luyện tâm trí và ảnh hưởng chính trị hậu trường."
      },
      {
        term: "Gom Jabbar",
        ipa: "/ˌɡɒm dʒəˈbɑːr/",
        deferred: true,
        def: "Cảnh sát hạch mở màn tự hỏi và giải thích ngay sau vài đoạn."
      },
      {
        term: "Kwisatz Haderach",
        ipa: "/ˈkwɪzæts ˈhɑːdərɑːk/",
        deferred: true,
        def: "Nhân vật tự đặt câu hỏi và giải đáp dần trong đối thoại đầu."
      },
      {
        term: "The Litany Against Fear",
        deferred: true,
        def: "Bài niệm tâm trí Paul tự nhắc khi giữ bình tĩnh trong cảnh sát hạch đầu sách."
      },
      {
        term: "Mentat / Landsraad / CHOAM",
        ipa: "/ˈmɛntæt/ · /ˈlændzrɑːd/ · /ˈtʃoʊm/",
        def: "Người thay máy tính, hội đồng Đại Gia tộc, liên minh thương mại."
      },
      {
        term: "Fremen",
        ipa: "/ˈfrɛmən/",
        def: "Cư dân bản địa sống sâu ở rìa sa mạc Arrakis."
      }
    ],
    cast: [
      {
        name: "Paul Atreides",
        ipa: "/əˈtreɪdiːz/",
        role: "Công tử 15 tuổi điềm tĩnh, hay mơ lặp lại về hang động sa mạc."
      },
      {
        name: "Lady Jessica",
        role: "Mẹ Paul, thành viên Bene Gesserit sắc sảo, kiềm chế."
      },
      {
        name: "Reverend Mother Gaius Helen Mohiam",
        ipa: "/ˈɡaɪəs ˈhɛlən moʊˈhiːəm/",
        role: "Nữ tu cấp cao đến Caladan kiểm tra Paul."
      },
      {
        name: "Duke Leto Atreides",
        role: "Cha Paul, chỉ đạo cuộc di dời sang Arrakis."
      },
      {
        name: "Baron Vladimir Harkonnen",
        ipa: "/ˈhɑːrkənən/",
        role: "Kẻ thù truyền kiếp từng nắm Arrakis, xuất hiện tại Giedi Prime."
      }
    ],
    alsoMentioned: [
      {
        name: "Feyd-Rautha",
        ipa: "/ˌfeɪd ˈraʊθə/",
        role: "cháu trai Nam tước"
      },
      {
        name: "Piter de Vries",
        ipa: "/ˈpiːtər də ˈvriːz/",
        role: "Mentat nhà Harkonnen"
      },
      {
        name: "Thufir Hawat",
        ipa: "/ˈθuːfɪər həˈwɑːt/",
        role: "Mentat an ninh"
      },
      {
        name: "Gurney Halleck",
        role: "chiến sư dạy chiến đấu"
      },
      {
        name: "Duncan Idaho",
        role: "kiếm sư cận vệ"
      },
      {
        name: "Dr. Wellington Yueh",
        ipa: "/ˈjuːeɪ/",
        role: "bác sĩ trường Suk"
      }
    ],
    watchouts: [
      "<strong>Không có số chương:</strong> Chia 3 Book; mỗi đoạn mở bằng lời trích của <strong>Princess Irulan</strong> về <strong>Muad'Dib</strong>.",
      "<strong>Chữ in nghiêng:</strong> Điểm nhìn đổi nhanh; đoạn <em>in nghiêng</em> là suy nghĩ nội tâm.",
      "<strong>Phụ lục cuối sách:</strong> Tránh mở sớm <code class=\"term-ref\">Terminology of the Imperium</code> kẻo vướng tiết lộ giữa truyện."
    ],
    anchors: [
      "Tương phản sinh thái nước mưa ở Caladan và cát gió ở Arrakis.",
      "Khoảng lệch giữa lời ngoại giao và độc thoại <em>in nghiêng</em> bên dưới.",
      "Cách Paul dùng bài tập hơi thở và tâm trí trước áp lực."
    ],
    checkpoints: [
      {
        id: "book-two-muaddib",
        label: "Book Two: Muad'Dib",
        progress: "~38% Kindle",
        spoilerBoundary: "~38% Kindle - Trang tiêu đề Book Two: Muad'Dib (sau đêm Arrakeen và chuyến thoát vào bão cát)",
        gatePrompt: "Chỉ mở khóa khi bạn đã đọc hết Book One: Dune (nhà Atreides sụp đổ tại Arrakeen) và vừa chạm trang tiêu đề Book Two: Muad'Dib.",
        recap: "Sau vụ phản bội và cuộc tập kích đêm ở Arrakeen, nhà <strong>Atreides</strong> tan rã. Paul và <strong>Lady Jessica</strong> thoát khỏi thành phố bằng tàu bay vào sâu vùng cát đỏ, buộc phải học cách sinh tồn trước cả bão cát lẫn hiểm họa dưới lòng đất.",
        glossary: [
          {
            term: "Fremkit / Stilltent",
            def: "Túi đồ sinh tồn và lều tái chế hơi ẩm kín gió giúp người sống sót qua cơn nóng sa mạc."
          },
          {
            term: "Thumper",
            def: "Thiết bị gõ nhịp đều xuống cát để dẫn dụ sâu cát từ xa."
          },
          {
            term: "Sietch",
            ipa: "/siːtʃ/",
            def: "Hang trú ẩn cộng đồng của người Fremen ẩn sâu trong vách đá sa mạc."
          },
          {
            term: "Shai-Hulud",
            ipa: "/ˌʃaɪ huːˈluːd/",
            def: "Cách gọi kính cẩn của người Fremen dành cho loài sâu cát khổng lồ."
          },
          {
            term: "Lisan al-Gaib / Mahdi",
            ipa: "/lɪˈsɑːn æl ˈɡɑːɪb/ · /ˈmɑːdi/",
            def: "Danh xưng tiên tri người Fremen dành cho người từ ngoài hành tinh đến; Book Two đi sâu vào cách người Fremen thực hành niềm tin này."
          }
        ],
        cast: [
          {
            name: "Stilgar",
            ipa: "/ˈstɪlɡɑːr/",
            role: "Thủ lĩnh điềm đạm của nhóm Fremen sâu trong sa mạc."
          },
          {
            name: "Chani",
            ipa: "/ˈtʃɑːni/",
            role: "Cô gái Fremen nhanh nhẹn gắn với bộ tộc, từng thoảng hiện trong giấc mơ Paul."
          }
        ],
        watchouts: [
          "<strong>Bước chuyển nhịp:</strong> Không khí cung đình trong Book One nhường chỗ cho luật lệ khắc nghiệt, sinh thái và văn hóa nước của Fremen.",
          "<strong>Thuật ngữ gốc Ả Rập:</strong> Herbert cố ý đưa vào để tạo chiều sâu bộ tộc; nghĩa thường lộ ra ngay trong ngữ cảnh hội thoại."
        ],
        anchors: [
          "Cách hai mẹ con Paul tự điều chỉnh phản xạ từ quý tộc Caladan sang kỷ luật tiết kiệm nước.",
          "Sự khác biệt giữa cách người ngoài và người Fremen nhìn nhận cùng một lời đồn tiên tri."
        ]
      },
      {
        id: "book-three-the-prophet",
        label: "Book Three: The Prophet",
        progress: "~72% Kindle",
        spoilerBoundary: "~72% Kindle - Trang tiêu đề Book Three: The Prophet (sau khoảng nhảy thời gian 2 năm tại sa mạc)",
        gatePrompt: "Chỉ mở khóa khi bạn đã đọc xong Book Two: Muad'Dib và vừa tới trang tiêu đề Book Three: The Prophet.",
        recap: "Paul mang tên <strong>Muad'Dib</strong> (tên riêng bộ tộc: <strong>Usul</strong>) hòa nhập sâu với người Fremen tại Sietch Tabr và gắn bó với <strong>Chani</strong>. Gia đình có thêm em gái <strong>Alia</strong> với nhận thức dị thường từ trong bụng mẹ.",
        glossary: [
          {
            term: "Fedaykin",
            ipa: "/fɛˈdaɪkɪn/",
            def: "Đội chiến binh cảm tử tinh nhuệ người Fremen do Paul huấn luyện."
          },
          {
            term: "Spacing Guild",
            def: "Tổ chức nắm độc quyền du hành liên sao, khiến cả Hoàng đế lẫn các Đại Gia tộc phải kiêng nể."
          },
          {
            term: "Padishah Emperor",
            ipa: "/ˈpɑːdɪʃɑː/",
            def: "Tước hiệu hoàng đế đứng đầu đế chế liên hành tinh."
          },
          {
            term: "Sardaukar",
            ipa: "/ˈsɑːrdəkɑːr/",
            def: "Đội quân thiện chiến riêng của Hoàng đế nhà Corrino, đối trọng chính trên chiến trường Arrakis."
          }
        ],
        cast: [
          {
            name: "Alia",
            ipa: "/ɑːˈliːə/",
            role: "Em gái nhỏ của Paul, nói chuyện chín chắn khác hẳn tuổi thật."
          },
          {
            name: "Emperor Shaddam IV",
            ipa: "/ʃəˈdɑːm/",
            role: "Hoàng đế nhà Corrino, người cầm trịch thế cân bằng quyền lực của đế chế."
          },
          {
            name: "Count Hasimir Fenring",
            ipa: "/ˈhæsɪmɪər ˈfɛnrɪŋ/",
            role: "Sứ giả thân tín và kín kẽ của Hoàng đế, giỏi quan sát và ngoại giao ngầm."
          }
        ],
        watchouts: [
          "<strong>Khoảng nhảy thời gian:</strong> Giữa hai Book có quãng trống ngắn nhưng thế cờ quân sự đã dịch chuyển lớn; bám sát các đoạn epigraph đầu mỗi phần để bắt kịp mốc.",
          "<strong>Góc nhìn mở rộng:</strong> Tuyến kể cắt nhanh hơn giữa Sietch Tabr, Arrakeen và phe triều đình."
        ],
        anchors: [
          "Cách câu chữ trong lời trích sử liệu của Princess Irulan đối chiếu với hành động thực tế của các phe.",
          "Áp lực giữa mong muốn cá nhân và sức nặng của biểu tượng tôn giáo đang lớn dần trên cát Arrakis."
        ]
      }
    ]
  },
  {
    id: "dune-messiah",
    title: "Dune Messiah",
    author: "Frank Herbert",
    year: 1969,
    type: "fiction",
    genres: ["Sci-Fi"],
    cover: "assets/covers/dune-messiah.webp",
    epub: "assets/epubs/dune-messiah.epub",
    series: {
      name: "Dune Chronicles",
      bookNumber: 2,
      previousTitle: "Dune (1965)",
      recap: "Cuối <strong>Dune</strong>, Paul đánh bại đối thủ, lên ngai hoàng đế, đính ước chính trị với <strong>Princess Irulan</strong> trong khi gắn bó với <strong>Chani</strong> và lo ngại cuộc <strong>Jihad</strong> sắp bùng nổ."
    },
    readTime: "~2 phút đọc",
    spoilerBoundary: "~7% Kindle - Biên bản hỏi cung Bronso of Ix và mở đầu cuộc họp mật trên hành tinh Wallach IX",
    updatedAt: "2026-12-25",
    teaser: "Mười hai năm sau cuộc chinh phạt, sử gia bị giam trong ngục tối và những kẻ thù cũ tụ họp dưới màn sương che mắt tiên tri.",
    context: "Mười hai năm sau tập 1, cuộc <strong>Jihad</strong> đã lan khắp đế chế. Cuốn 2 ngắn, đặc quánh đối thoại triết luận và âm mưu cung đình.",
    glossary: [
      {
        term: "Bronso of Ix",
        ipa: "/ˈbrɒnsoʊ əv ˈɪks/",
        def: "Sử gia chờ hành quyết vì viết góc nhìn thế tục về Muad'Dib."
      },
      {
        term: "Bene Tleilax / Tleilaxu",
        ipa: "/ˈbɛni ˈtleɪlæks/ · /tleɪˈlæksuː/",
        def: "Phe kỹ nghệ sinh học khép kín, nổi tiếng với tạo phẩm nhân tạo."
      },
      {
        term: "Face Dancer",
        def: "Điệp viên Tleilaxu đổi được khuôn mặt, vóc dáng và giọng nói."
      },
      {
        term: "Ghola",
        ipa: "/ˈɡoʊlə/",
        deferred: true,
        def: "Bản chất và mục đích tạo phẩm sẽ lộ rõ trong cảnh họp Wallach IX."
      },
      {
        term: "Guild Steersman",
        def: "Hoa tiêu Spacing Guild có khả năng che khuất tầm nhìn tiên tri quanh mình."
      },
      {
        term: "Qizarate",
        ipa: "/kɪˈzɑːrət/",
        def: "Tầng lớp tăng lữ Fremen nắm quyền nghi lễ và kiểm duyệt đức tin."
      }
    ],
    cast: [
      {
        name: "Scytale",
        ipa: "/ˈsaɪteɪl/",
        role: "Sứ giả Face Dancer phe Bene Tleilax, điềm đạm và khó lường."
      },
      {
        name: "Edric",
        ipa: "/ˈɛdrɪk/",
        role: "Hoa tiêu Spacing Guild sống trong bể khí hương dược cam."
      },
      {
        name: "Reverend Mother Gaius Helen Mohiam",
        ipa: "/ˈɡaɪəs ˈhɛlən moʊˈhiːəm/",
        role: "Nữ tu Bene Gesserit chủ trì cuộc họp mật tại Wallach IX."
      },
      {
        name: "Princess Irulan",
        ipa: "/ˈɪrʊlæn/",
        role: "Hoàng hậu danh nghĩa, giữ liên lạc ngầm với hội nữ tu."
      }
    ],
    alsoMentioned: [
      {
        name: "Paul Muad'Dib",
        ipa: "/muːˈɑːdiːb/",
        role: "Hoàng đế"
      },
      {
        name: "Alia",
        ipa: "/ɑːˈliːə/",
        role: "em gái Paul"
      },
      {
        name: "Chani",
        ipa: "/ˈtʃɑːni/",
        role: "bạn đời Paul"
      },
      {
        name: "Korba",
        role: "tăng lữ Qizarate"
      }
    ],
    watchouts: [
      "<strong>Khung hỏi cung:</strong> Mở đầu là bản ghi Q&A của tử tù <strong>Bronso</strong> trước mạch truyện chính.",
      "<strong>Không số chương rành mạch:</strong> Nhiều bản Kindle chia bằng epigraph ngắn; nhịp truyện nghiêng về đối thoại kín ý."
    ],
    anchors: [
      "Cách 12 năm hậu chiến được kể bằng giọng thần thánh hóa của Qizarate đối lập lời Bronso.",
      "Mức độ thiếu tin tưởng lẫn nhau ngay giữa các phe ngồi cùng bàn họp."
    ],
    checkpoints: [
      {
        id: "arrakeen-court",
        label: "Triều đình Arrakeen",
        progress: "~30% Kindle",
        spoilerBoundary: "~30% Kindle - Sau buổi thiết triều trao tặng ghola Hayt tại pháo đài Arrakeen",
        gatePrompt: "Chỉ mở khóa khi bạn đã đọc tới hết buổi tiếp kiến khi đại sứ Edric trao tặng món quà Hayt cho Paul tại pháo đài Arrakeen.",
        recap: "Nhóm âm mưu trên <strong>Wallach IX</strong> quyết định không tấn công trực diện để tránh biến Paul thành tử đạo. Tại <strong>Arrakeen</strong>, đại sứ <strong>Edric</strong> diện kiến ngai vàng và dâng món quà đặc biệt từ phe Tleilaxu khiến cả Paul lẫn <strong>Stilgar</strong> đều cảnh giác.",
        glossary: [
          {
            term: "Zensunni",
            ipa: "/zɛnˈsʊni/",
            def: "Truyền thống triết học khổ hạnh cũ, ảnh hưởng mạnh tới lối đối đáp kiệm lời và sắc bén."
          },
          {
            term: "Paul's Keep (the Keep)",
            def: "Pháo đài hoàng gia khổng lồ ở Arrakeen, nơi đặt ngai vàng và các phiên họp hội đồng đế chế."
          },
          {
            term: "Imperial Council",
            def: "Hội đồng cố vấn tối cao quanh Paul, quy tụ cả cận thần Fremen cũ lẫn giới quyền quý mới."
          }
        ],
        cast: [
          {
            name: "Hayt",
            ipa: "/heɪt/",
            role: "Ghola mang dáng dấp quen thuộc của người quá cố, được luyện thêm tư duy Mentat và triết lý Zensunni."
          },
          {
            name: "Stilgar",
            ipa: "/ˈstɪlɡɑːr/",
            role: "Cựu thủ lĩnh sa mạc nay giữ vai trò phụ tá quản trị đế chế, vẫn hoài nghi đồ tạo tác ngoại giới."
          }
        ],
        watchouts: [
          "<strong>Ngôn ngữ hàm ẩn:</strong> Các đoạn đối thoại trong cung đình thường có nhiều tầng nghĩa ngầm và ám hiệu giữa các phe.",
          "<strong>Âm sắc tên Hayt:</strong> Herbert chọn cách đọc trùng âm với từ <em>hate</em>; âm sắc này gợi không khí nặng nề quanh nhân vật."
        ],
        anchors: [
          "Khoảng cách giữa thái độ thẳng thắn của Hayt và mục đích mờ ám của kẻ đã gửi anh ta tới.",
          "Sự chênh lệch giữa cung điện nguy nga ở Arrakeen và nỗi nhớ đời sống sa mạc cũ của các cựu chiến binh."
        ]
      }
    ]
  }
];
