# Lịch sử phiên bản — Storyline

> [English](CHANGELOG.md) · **Tiếng Việt**

Những thay đổi đáng chú ý. Số phiên bản khớp với `manifest.json`.

## [0.5.3] — 2026-12-30

### Thêm mới
- **Tắt function calling thì tiện ích không còn đứng hình.** Khi có Character State, người kể giờ báo thay đổi chỉ số và thời gian bằng thẻ chữ ngắn, được ẩn khỏi chat. Trước đây đồng hồ và sheet cứ đứng yên. Cần Character State 3.7.3 trở lên. Cột mốc và xúc xắc vẫn chạy đều hơn hẳn khi bật function calling.
- **[Model đã thử](MODELS.vi.md)**: model AI nào đã được thử, với cài đặt gì, và kết quả ra sao.

### Thay đổi
- Khi tới một cột mốc, người kể nhận trọn sự thật của mốc đó cho cảnh ấy, và các mốc kế tiếp được giấu cho tới khi kể xong. Ngay trước khi viết, nó còn được nhắc phải kể cảnh đó.
- Manh mối của một cột mốc dài được tới 2.000 ký tự.
- Người kể được dặn viết bằng chữ bình dị hơn, ít ví von hơn. *Output Reminder* của riêng bạn vẫn thay thế phần này.
- Xúc xắc: mỗi lượt AI chỉ được dạy một cách gieo, và gieo không cộng điểm khi nhân vật không có số cho chỉ số đó, thay vì tự bịa ra.

### Sửa lỗi
- Thẻ chỉ dùng để giữ file lưu bị liệt kê cho AI như một nhân vật có sheet, và đôi khi AI ghi thay đổi chỉ số vào đó. Giờ nó không còn trong danh sách.
- Đánh dấu cột mốc bằng tay ở chat chưa có tin nhắn nào giờ có thông báo, thay vì bấm mà không thấy gì.

## [0.5.2] — 2026-12-27

### Sửa lỗi
- Câu trả lời mang tên người kể ngay từ lúc hiện ra. Trước đây khi bật streaming, nó hiện tên thẻ nhân vật cho tới lúc AI viết xong.
- Editor: nút *Remove* của tiện ích không còn tràn ra ngoài cửa sổ. Tên tiện ích trong Editor và Hub nằm trên một dòng khi đủ chỗ.

## [0.5.1] — 2026-12-27

### Sửa lỗi
- **Gỡ truyện thì câu trả lời của AI lấy lại tên cũ.** Trước đây chúng giữ luôn tên *Narrator*. Chat đã gắn truyện từ trước bản này thì câu trả lời lấy tên nhân vật của chat.
- Tài liệu không còn bảo thư mục extension phải tên `Storyline`. Cài từ link sẽ tạo thư mục `SillyTavern-Storyline`, và chạy bình thường.

### Thay đổi
- Tiện ích không còn ghi là bản alpha.
- Extension khai rõ là cần SillyTavern từ 1.18.0.
- README nói đúng những gì được gửi tới AI và khi nào kết nối tới GitHub.

## [0.5.0] — 2026-12-27

### Cột mốc và kết cục
- **Bí mật mà người kể chuyện chưa biết.** Nó chỉ có khoảnh khắc mở ra bí mật và vài manh mối, tới lúc người chơi đến nơi mới được cho biết sự thật. Kết cục cũng vậy và khép truyện lại; mỗi phiên chỉ tới một kết cục.
- Người chơi ép hỏi bí mật quá sớm thì người kể chuyện được dặn để nhân vật né, nói dối, hoặc thật sự không biết, chứ không tự bịa đáp án. Nó không được cho biết bí mật đó là gì.
- Một cột mốc tới bằng một cảnh truyện, hoặc khi một chỉ số của extension Character State chạm mức. Model không gọi được tool thì đánh dấu ngay trong câu trả lời, và kể cảnh đó chậm một câu.
- **Trong chat**: mỗi cột mốc một thẻ nhỏ, kết cục một thẻ lớn, thẻ nào cũng rút lại được.
- **Story Hub → Hành trình**: đã tới đâu, gợi ý cho từng bí mật đang mở, và những kết cục đã thấy. AI bỏ sót thì đánh dấu tay được.
- **Editor**: tab *Openings* nay là **Arc**, có thêm khối *Milestones and endings* không bắt buộc. *Check* liệt kê chỗ còn thiếu.
- Kết cục đã thấy được đếm theo từng truyện và hiện thành sao ở màn Start, trong Hub và trên thẻ kết cục. Xoá phiên vẫn còn, và mở lại một phiên đã kết thì sao trở lại.
- Truyện mẫu dùng đủ tính năng này, và định dạng import cũng hỗ trợ.
- Truyện không có cột mốc chơi y như trước.

### Chọn thẻ nào thì mang tên thẻ đó
- Cả truyện gọi bạn bằng tên trên thẻ, và persona không còn bị gửi kèm.
- Tin nhắn của bạn mang tên và ảnh của thẻ. Tin cũ và persona đang chọn được giữ nguyên.
- Thẻ người chơi được gửi trọn vẹn, chỉ rút ngắn khi prompt không đủ chỗ.
- Nên dùng Memory Weaver từ 0.10.1: bản cũ ghi ký ức của bạn theo tên persona.

### Thay đổi
- Các tab của Editor không còn bị khuất trên màn hình hẹp.
- Tiện ích đang tắt không còn hiện cảnh báo.
- Người kể chuyện có thể trả lời câu hỏi trực tiếp của người chơi rồi mới kể tiếp.

### Sửa lỗi
- `{{char}}` trong thẻ, ghi chú hay lorebook nhúng của một nhân vật là tên nhân vật đó, không phải tên truyện.
- Chỉ số dạng chữ của Character State (như *Mood: calm*) từng tới AI thành `NaN`.

## [0.4.0] — 2026-12-04

- **Storyline trong bảng Extensions**: truyện đang chạy, tình trạng của nó, và nút mở Thư viện, mở Hub.
- **Tình trạng phiên**: một chấm trên nút Story và một khối trong Hub cho biết đang vướng gì và sửa thế nào — chưa kết nối API, model không gọi được tool, prompt quá dài.
- *Story Functions* đổi tên thành **Add-ons** (tiện ích).
- Màn Start cảnh báo khi model đang chọn không gọi được tool.

## [0.3.0] — 2026-11-28

- **Chơi tiếp chỗ đang dở** — truyện đã chơi hiện nút *Continue* (mở lại session gần nhất), nút **+** để bắt đầu session mới, và danh sách **Sessions…** để mở lại hoặc xoá từng lần chơi.
- **Lưu mà không cần đóng** — nút Save ở đầu editor và **Ctrl+S**; trình duyệt cảnh báo trước khi reload làm mất chỉnh sửa chưa lưu.
- **Sắp xếp và nhân bản** — chuyển opening và cast lên/xuống (thứ tự cast là độ ưu tiên budget), nhân bản opening, bật/tắt lorebook liên kết.
- **Story Hub chia ba tab** — Session · Cast · Advanced; mỗi function một dòng, nút Detach được dời ra chỗ khó bấm nhầm.
- **Đếm token đúng theo ngôn ngữ** — tiếng Việt, Nhật, Trung, Hàn và các hệ chữ khác không còn bị đếm như tiếng Anh, nên truyện dài không phải tiếng Anh hết bị tràn context; nhờ đếm sát hơn, truyện được dùng 85% cửa sổ prompt thay vì 70%.
- **Xoá gọn** — xoá storyline có thể xoá luôn các session và thẻ ẩn của nó.
- **Sửa lỗi** — opening có `{{user}}` không còn gửi nguyên macro cho AI, đổi nhãn người kể thì tin cũ cũng đổi theo, tên file xuất ra giữ được chữ có dấu, và danh sách chọn thẻ người chơi không còn hiện thẻ ẩn của truyện.

## [0.2.1] — 2026-11-03

- **Mẫu theo thể loại** cho Story Rules: phiêu lưu, đời thường, mô phỏng, trinh thám, tình cảm, kinh dị, hài. Mẫu được thêm vào chữ của bạn, không bao giờ ghi đè.
- Thư viện trống có nút **Chơi truyện mẫu**.
- Hub và màn Start cảnh báo khi chưa kết nối API.
- **Continue** sau một thẻ xúc xắc viết câu kể tiếp theo, không lặp lại tin của bạn.
- Extension chạy được khi thư mục không tên là `Storyline`, như khi cài từ link repo.

## [0.2.0] — 2026-10-31

- **Editor thiết kế lại** — sáu tab theo đúng thứ tự viết truyện (Story · Openings · Cast · Narration · Extras · Check), nhãn "Sent to AI" / "Players only" trên từng field, và **danh sách Readiness** bấm vào là nhảy tới chỗ còn thiếu.
- **Một màn Start duy nhất** — pitch, bạn chơi vai ai và opening nào (hoặc bắt đầu trống) trong một popup; Cancel không bao giờ tạo gì.
- **Cast gọn** — thêm nhiều nhân vật một lúc từ picker có tìm kiếm và avatar; mỗi nhân vật một dòng mảnh với công tắc Always / Full.
- **Thư viện và Hub gọn hơn** — nút Play + menu ⋯, pitch trên mỗi dòng, thanh **prompt budget** trực tiếp trong Hub, các block thu gọn có nút Copy trong `/storyline debug`.
- **Swipe viết lại thật sự** — câu đang bị swipe không còn bị gửi lại cho model; dùng đúng **persona đang chọn** (không phải persona mặc định); budget prompt dùng **context size thật** của API chat completion.
- **Linked lorebook khớp key giống SillyTavern** — theo cài đặt hoa/thường và nguyên từ, regex có flag, key tiếng Nhật/Trung, giữ entry order cao trước; sửa World Info không cần F5.
- **Sửa lỗi** — editor không còn hỏng với storyline có lorebook, theme sáng đọc được, đổi banner cập nhật avatar truyện, Enter không còn bấm nút hai lần.
- **Lệnh gọi tool bị gõ thành chữ** — các lần chạy tool trước đó đến với AI dưới dạng một ghi chú hệ thống ngắn thay vì cú pháp gọi hàm dễ bị chép lại, dòng giả `name({...}) => …` bị xoá khỏi lịch sử, và một cảnh báo báo cho bạn khi câu trả lời có dòng như vậy (lệnh đó không chạy — hãy swipe để tạo lại).
- **Seed cast khi bắt đầu** — bắt đầu session luôn seed cast liên kết vào Character State (khi World State bật), kể cả khi truyện đó đã từng được seed.
