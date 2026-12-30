<div align="center">

# Storyline — Chế độ chat "Người Kể Chuyện" cho SillyTavern

**Bạn vào vai nhân vật chính. Cả thế giới tự kể chuyện.**

[🌐 English](README.md) | [🇻🇳 Tiếng Việt](README.vi.md) · [📖 Tài liệu đầy đủ (VI)](USER_GUIDE.vi.md) · [📖 Full Documentation (EN)](USER_GUIDE.md) · [📋 Lịch sử phiên bản](CHANGELOG.vi.md)

<img src="docs/screenshots/storyteller-chat.webp" alt="Storyline: storyteller narration with a dice roll and a stat change card" width="680">

</div>

---

## Đây là gì?

**Storyline** thêm một chế độ chat mới vào SillyTavern: assistant trở thành **Người Kể Chuyện (Storyteller)** — thuật lại thế giới quanh nhân vật của bạn bằng văn xuôi liên tục. Không nhãn nhân vật, không lượt nói, không cần một character card đóng vai người dẫn chuyện. Bạn gõ nhân vật làm gì; câu chuyện tự triển khai xung quanh họ.

**Thể loại nào cũng được:** phiêu lưu, đời thường, mô phỏng (sim), trinh thám, tình cảm, kinh dị, học đường hay công sở. Đổ xúc xắc và bảng chỉ số chỉ là phần thêm tuỳ chọn khi bạn muốn chơi kiểu RPG.

```
Character Chat:  một nhân vật đang nói với tôi.
Group Chat:      vài nhân vật đang nói với tôi.
Storyline:       một câu chuyện đang được kể quanh tôi.
```

## Bí mật mà AI không lỡ miệng được

AI mà biết trước cú twist thì thế nào cũng khai ra. Nên Storyline không nói cho nó biết.

Mỗi bí mật của truyện nằm trong một **cột mốc**: khoảnh khắc mở ra nó, vài manh mối, và sự thật. Người kể chuyện chỉ có khoảnh khắc và manh mối, tới lúc bạn chơi đến nơi mới được cho biết sự thật. **Kết cục** cũng vậy, và khép truyện lại; những kết cục bạn đã thấy được sưu tầm thành sao, nên có lý do để chơi lại.

*The Salt Ledger*, truyện mẫu đi kèm extension, có ba bí mật và ba kết cục. Thư viện còn trống sẽ mời bạn chơi thử bằng một nút: **Chơi truyện mẫu**.

<p align="center"><img src="docs/screenshots/ending-card.webp" alt="Những dòng cuối của truyện và thẻ kết cục: 2 trên 3 cột mốc, đã thấy hai trên ba kết cục" width="400"></p>

## Có gì mới ở v0.5

- **Cột mốc và kết cục** — truyện có những bí mật mà AI chưa biết, và có cách để khép lại.
- **Chọn thẻ nào thì mang tên thẻ đó** — truyện gọi bạn bằng tên trên thẻ, tin nhắn của bạn mang tên và ảnh của thẻ, còn persona không bị gửi kèm nữa.
- **Sửa lỗi** — `{{char}}` trong thẻ của nhân vật là tên của chính nhân vật đó, và chỉ số dạng chữ của Character State tới AI đúng là chữ. Từ 0.5.1, gỡ truyện thì câu trả lời của AI lấy lại tên cũ.
- **Từ 0.5.3** — tắt function calling thì chỉ số và đồng hồ vẫn chạy (cùng Character State 3.7.3), và có trang [model đã thử](MODELS.vi.md).

Mọi phiên bản: [CHANGELOG.vi.md](CHANGELOG.vi.md).

## Vì sao bạn cần nó

| Không có | Có Storyline |
| --- | --- |
| AI biết trước cú twist nên lỡ miệng sớm | AI chỉ biết từng bí mật **khi bạn chơi tới đó** |
| Narrator = một card nhân vật giả, description bị leak vào mọi prompt | Người Kể Chuyện **không có danh tính card** — host card chỉ là nơi lưu chat, bị loại khỏi prompt hoàn toàn |
| Một card = một giọng nói | Cả thế giới được kể: địa điểm, sự kiện, NPC, hội thoại trong ngoặc kép — không gì là "diễn giả" |
| Định nghĩa nhân vật của bạn xung đột với card | **Bạn quyết định chơi vai ai** — persona hoặc bất kỳ card nào, chọn mỗi session |
| Chat dài là quên cốt truyện | Các tích hợp tuỳ chọn thêm world state, xúc xắc và trí nhớ dài hạn — phủ lên trên |
| Truyện nằm lộn xộn trong lorebook | **Thư viện Truyện (Story Library)**: mỗi truyện là một định nghĩa có version, xuất/nhập được, có banner, pitch, opening, cast và prompt riêng |

## Nó làm được gì

- **Thư viện Truyện** — định nghĩa truyện độc lập với character card: tiêu đề, thể loại, banner, pitch, world & plot, story rules, key facts, narration style, opening, cột mốc và kết cục, cast và lorebook liên kết. Xuất/nhập JSON ([định dạng + prompt cho AI](IMPORT_FORMAT.vi.md)), nhân bản, tìm kiếm và lọc theo thể loại.
- **Thuật kể chuyện** — toàn bộ prompt generation được dựng lại qua các hook chính thức của SillyTavern: nhận diện người kể → bối cảnh truyện → cột mốc → guideline → linked lorebook → tiện ích → key facts → người chơi → nhân vật liên quan → NPC → ký ức → world state → xúc xắc → lịch sử → luật output. Mọi thứ khác giữ nguyên bản: streaming, abort, swipe, branch, lưu chat.
- **Màn Start session** — trước mỗi session, chọn persona của bạn hoặc bất kỳ card nào làm người chơi (`{{user}}`) và chọn opening. Card người chơi không bao giờ là người nói và không bị quét như cast; description/personality của card trở thành sheet người chơi, truyện gọi bạn bằng tên trên card, tin nhắn của bạn mang tên và ảnh của card, còn persona không được gửi kèm.
- **Cột mốc và kết cục** — giấu bí mật của truyện khỏi AI cho tới khi người chơi đi tới nơi. Người kể chỉ biết khoảnh khắc và vài manh mối, tới đúng lúc mới được cho biết sự thật, qua một cảnh truyện hoặc qua một chỉ số (khi có Character State). Mỗi cột mốc có một thẻ trong chat, Hub hiện Hành trình kèm gợi ý, và các kết cục được sưu tầm thành sao qua nhiều lần chơi. Tuỳ chọn, theo từng truyện.
- **Chèn nhân vật thông minh** — nhân vật liên kết chỉ là tham chiếu nhẹ. Mỗi lượt, chỉ những nhân vật được nhắc trong cửa sổ truyện gần đây mới được nạp (có cache) và chèn vào, mỗi người giới hạn token riêng và tổng chung. Truyện chạy hoàn hảo với **không** nhân vật liên kết nào.
- **Story Hub** — nút dashboard trực tiếp cạnh ô nhập chat: hành trình, thanh prompt budget, góc nhìn (ngôi 1/2/3), công tắc tiện ích, cast, NPC đã ghi và override prompt theo chat.
- **Session có tên thật** — chat được đặt tên `"<Tên Truyện> #<số session>"`, banner truyện thành avatar của chat, chip "Narrator" thay tên host card.
- **Tiện ích có sẵn** — Character Name Generator (có tool thật), World State, Dice Roller, Memory Keeper. Bật/tắt theo truyện, theo chat.

<p align="center"><img src="docs/screenshots/story-hub.webp" alt="Storyline Story Hub" width="560"></p>

<p align="center"><em>Story Hub: các mốc của phiên chơi, ngân sách prompt và ngôi kể.</em></p>

## Triết lý thiết kế

- **Độc lập mặc định.** Storyline là lớp định nghĩa/thuật chuyện. Ba extension bạn bè — Character State, Dice Weaver, Memory Weaver — là nguồn dữ liệu tuỳ chọn. Thiếu cái nào: truyện vẫn chạy y nguyên, không crash, không section rác trong prompt. Không import chéo bao giờ (chỉ đọc `globalThis` API đã tài liệu hoá).
- **Không có thực thể narrator giả.** Host card chỉ để lưu chat. Nó không bao giờ được resolve, chèn hay nhắc tới trong bất kỳ block prompt nào.
- **Override prompt có kiểm soát.** Quiet prompt, group chat và generateRaw của extension khác không bao giờ bị chiếm. Dry run vẫn override (đếm token chính xác). Chat thường của extension khác không bị đụng.
- **Mọi thứ là data.** Import là `JSON.parse` + chuẩn hoá schema. Định nghĩa truyện nằm trong settings; trạng thái theo chat nằm trong chat metadata.
- **Không có server riêng.** Storyline không thu thập gì. Truyện của bạn chỉ gửi tới AI bạn đã kết nối trong SillyTavern, như mọi chat thường. Khi AI đó dùng tool của Storyline (đặt tên nhân vật mới, chạm một mốc), SillyTavern gửi thêm một request để AI viết tiếp. Nếu AI xin tên mà không tự đề xuất, Storyline gửi một request ngắn để lấy tên. Nút Install và Update của các extension đồng hành tải từ GitHub.

## Điểm nổi bật

- 🌐 **Giao diện tiếng Anh hoặc tiếng Việt** — đổi ở thanh tiêu đề Thư viện truyện hoặc bằng `/storyline lang en|vi` (mặc định tiếng Anh; prompt gửi cho AI luôn là tiếng Anh).
- 🌗 **Theo theme của bạn** — mọi cửa sổ Storyline dùng màu theme SillyTavern, sáng hay tối.
- 🎭 **Góc nhìn theo chat** — ngôi 1, ngôi 2 (mặc định) hay ngôi 3, đổi giữa truyện từ Hub hoặc `/storyline perspective 2`.
- 🧠 **Tiết kiệm token** — block nhân vật quét theo độ liên quan, cắt theo budget, **budget planner cắt bớt phần cắt được để prompt vừa cửa sổ thật của model** (có ghi chú `## Prompt Budget` khi phải cắt), 30 NPC mới nhất vào prompt còn toàn bộ registry lưu trong file chat, recall trí nhớ theo tầng — `/storyline debug` hiện đúng thứ tự block, số token và các lần cắt budget, kèm nút Copy cho prompt đã flatten.
- 🖼 **Theo ý bạn** — banner truyện (làm avatar của truyện trong chat), nhiều opening, narration style tuỳ chỉnh theo truyện và theo chat, editor mở rộng với bộ đếm token trực tiếp, danh sách readiness.
- 🤝 **Tích hợp có kiểm soát** — đọc world state chỉ là chiếu dữ liệu; thay đổi state chỉ qua đường cập nhật có kiểm tra của Character State; độ ngẫu nhiên xúc xắc chỉ từ Dice Weaver; AI không bao giờ tự ghi memories.

## Tương thích

- SillyTavern **1.18.0+**
- API chat completion: trải nghiệm đầy đủ (tool calling tự nhận diện). API text completion: chạy được. Khi không có function calling, cột mốc, xúc xắc, chỉ số và đồng hồ dùng thẻ chữ ẩn thay thế (cột mốc khi đó lộ sự thật chậm một câu); instruct-mode wrapping bị bỏ qua.
- Model đã thử, cài đặt nên dùng và kết quả: **[MODELS.vi.md](MODELS.vi.md)**.
- Chat đơn nhân vật (group chat không host được Storyline).

## Cài đặt

**Yêu cầu:** SillyTavern **1.18.0+**.

**Cách 1 — cài từ SillyTavern (khuyên dùng):**

1. Mở panel **Extensions** (icon mảnh ghép) → bấm **Install extension**.
2. Dán Git URL của repository này: `https://github.com/khangdh0202/SillyTavern-Storyline`.
3. Chọn **Install just for me** hoặc **Install for all users**.
4. Reload SillyTavern (F5). **Icon sách vàng** xuất hiện trên thanh công cụ — bấm vào để tạo truyện đầu tiên.

**Cách 2 — thủ công:**

Clone repository bằng git vào thư mục extensions, rồi reload SillyTavern (F5):

- Theo user: `data/<user-handle>/extensions/SillyTavern-Storyline`
- Cho mọi user: `public/scripts/extensions/third-party/SillyTavern-Storyline`

**Nâng phiên bản mới:** panel Extensions → **Manage extensions** → *Update* (hoặc `git pull` trong thư mục extension), rồi reload trang (F5). Định nghĩa truyện nằm trong file settings và trạng thái theo chat nằm trong file chat — nâng version không bao giờ đụng tới chúng.

**Xử lý sự cố:** nếu icon sách vàng không xuất hiện — kiểm tra console trình duyệt (F12) tìm `[Storyline]`, và xác nhận extension có trong danh sách và đang bật ở panel Extensions → **Manage extensions**.

## Tài liệu

📖 **[USER_GUIDE.vi.md](USER_GUIDE.vi.md)** — tài liệu đầy đủ bằng tiếng Việt.
🌐 **[USER_GUIDE.md](USER_GUIDE.md)** — the full manual in English.
🧪 **[MODELS.vi.md](MODELS.vi.md)** — model AI nào đã được thử, với cài đặt gì, và kết quả ra sao.

## Các extension bạn bè (tuỳ chọn)

Storyline được thiết kế là lớp thuật chuyện bên trên ba extension tuỳ chọn, hoàn toàn độc lập:

- **Character State** → tiện ích *World State*: sheet sống cho người chơi, cast và side NPC, scene và đồng hồ trong game, được chiếu vào context người kể mỗi lượt. Thay đổi state chỉ qua đường cập nhật có kiểm tra của chính nó.
- **Dice Weaver** → tiện ích *Dice Roller*: nguồn duy nhất của độ ngẫu nhiên xúc xắc với thẻ kết quả trong chat; Storyline thêm hướng dẫn khi nào gieo và gạch marker xúc xắc khỏi lịch sử.
- **Memory Weaver** → tiện ích *Memory Keeper*: trí nhớ dài hạn ghi nền, được chiếu lại thành block **Story Memories** giới hạn budget với recall theo tầng.

Không cái nào là bắt buộc. Với 0 extension, Storyline vẫn là trải nghiệm người kể chuyện hoàn chỉnh.

| Extension bạn bè | Tiện ích của Storyline | Phiên bản tối thiểu cho Storyline này |
|---|---|---|
| [Character State](https://github.com/khangdh0202/SillyTavern-CharacterStats) | World State | 3.1.0 |
| [Dice Weaver](https://github.com/khangdh0202/SillyTavern-DiceWeaver) | Dice Roller | 0.6.0 |
| [Memory Weaver](https://github.com/khangdh0202/SillyTavern-MemoryWeaver) | Memory Keeper | 0.10.1 |

Không cần cài tay: mỗi dòng tiện ích trong editor và Story Hub hiện trạng thái extension kèm nút **Cài đặt** (hộp cài của chính SillyTavern, điền sẵn nhánh `main`), **Bật**, hoặc **Cập nhật** khi bản đã cài cũ hơn bản tối thiểu. Tiện ích thiếu extension chỉ đơn giản bị bỏ khỏi prompt.

## 🐞 Báo lỗi & hỗ trợ

Gặp lỗi hoặc có câu hỏi? Mở issue tại **[GitHub Issues](https://github.com/khangdh0202/SillyTavern-Storyline/issues/new/choose)** và chọn *Bug report* hoặc *Question / idea* — form sẽ hỏi đủ thông tin cần thiết.

Một báo lỗi tốt gồm:

- phiên bản SillyTavern và phiên bản Storyline (panel Extensions → Manage extensions)
- API / model bạn đang dùng
- các bước tái hiện: bạn đã làm gì, mong đợi gì, thực tế xảy ra gì
- lỗi trong console trình duyệt (F12 → Console) nếu có — copy các dòng màu đỏ
- ảnh chụp màn hình khi hiển thị sai

Hãy xoá nội dung truyện riêng tư và API key trước khi đăng — issue là công khai.

## ❤️ Ủng hộ

Nếu Storyline làm câu chuyện của bạn hay hơn, hãy cân nhắc ủng hộ dự án:

[![Ko-fi](https://img.shields.io/badge/Support%20on-Ko--fi-ff5e5b?logo=kofi&logoColor=white)](https://ko-fi.com/kdturtle)

hoặc bấm nút **💜 Sponsor** trên đầu repository (được bật qua [`.github/FUNDING.yml`](.github/FUNDING.yml) → `ko_fi: kdturtle`).

## License

Phát hành theo [GNU General Public License v3.0 (GPL-3.0)](LICENSE) — tự do sử dụng, sửa đổi và phân phối lại; mọi fork hoặc redistribution phải giữ mã nguồn mở theo cùng license. © 2026 kdturtle.
