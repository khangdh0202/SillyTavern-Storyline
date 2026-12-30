# Storyline — Tài liệu người dùng

[🌐 English](USER_GUIDE.md) | [🇻🇳 Tiếng Việt](USER_GUIDE.vi.md) · ← Quay lại [README](README.vi.md)

Tài liệu đầy đủ cho extension Storyline (**v0.2.0**): mọi tính năng, mọi lệnh, từng bước một.

---

## Mục lục

1. [Khái niệm cốt lõi: định nghĩa truyện vs session chat](#1-khái-niệm-cốt-lõi)
2. [Bắt đầu](#2-bắt-đầu)
3. [Thư viện Truyện](#3-thư-viện-truyện)
4. [Trình soạn thảo Storyline](#4-trình-soạn-thảo-storyline)
5. [Bắt đầu một session](#5-bắt-đầu-một-session)
6. [Chơi: Người Kể Chuyện làm gì](#6-chơi-người-kể-chuyện-làm-gì)
7. [Story Hub](#7-story-hub)
8. [Góc nhìn (perspective)](#8-góc-nhìn-perspective)
9. [Add-ons](#9-add-ons)
10. [Prompt tuỳ chỉnh theo chat](#10-prompt-tuỳ-chỉnh-theo-chat)
11. [Story NPCs](#11-story-npcs)
12. [Cast liên kết & độ liên quan](#12-cast-liên-kết--độ-liên-quan)
13. [Lệnh slash](#13-lệnh-slash)
14. [Debug prompt](#14-debug-prompt)
15. [Nhập / Xuất](#15-nhập--xuất)
16. [Dữ liệu nằm ở đâu](#16-dữ-liệu-nằm-ở-đâu)
17. [Tích hợp tuỳ chọn](#17-tích-hợp-tuỳ-chọn)
18. [Giới hạn](#18-giới-hạn)
19. [FAQ & xử lý sự cố](#19-faq--xử-lý-sự-cố)

---

## 1. Khái niệm cốt lõi

Có **hai tầng** dữ liệu, hiểu được hai tầng này là hiểu được phần lớn cách Storyline vận hành:

| Tầng | Nằm ở đâu | Ai thay đổi |
| --- | --- | --- |
| **Định nghĩa truyện** (tiêu đề, cốt truyện, prompt, scenario, cast, mặc định) | Settings SillyTavern (`extension_settings.storyline`) | Chỉ bạn — qua Editor |
| **Trạng thái session chat** (truyện gắn, góc nhìn, override theo chat, công tắc tiện ích, NPC đã ghi, cột mốc đã tới) | Metadata và biến cục bộ của chat hiện tại | Bạn (Story Hub / lệnh) và bản thân câu chuyện |

- Một định nghĩa truyện nuôi được **nhiều session**: mỗi lần **Start** tạo một chat mới tên `<Tên Truyện> #N`.
- Sửa truyện không thay đổi lịch sử các session có sẵn — phần lớn thay đổi (cốt truyện, prompt, cast) áp dụng từ tin nhắn kế tiếp.
- **Attach** gắn storyline vào chat hiện có, giữ nguyên chat và lịch sử; chỉ tên trên câu trả lời của AI đổi thành tên người kể của truyện (mặc định là *Narrator*). **Detach** trả lại tên cũ, xoá key Storyline và chat trở lại thành chat thường.

## 2. Bắt đầu
1. Cài extension (xem [README](README.vi.md)) rồi reload SillyTavern (F5).
2. Bấm **icon sách vàng** trên thanh công cụ (cùng hàng Persona / World Info) — hoặc menu đũa phép (Extensions) → *Storylines*.
3. Bấm **New**. Đặt **tiêu đề** và viết **World & Plot** (điều AI cần biết về bối cảnh). Mọi thứ khác là tuỳ chọn và có mặc định hợp lý.
4. (Tuỳ chọn) Thêm một **Opening** — đoạn kể mở màn của mỗi session.
5. Mở tab **Check**: danh sách kiểm tra cho biết còn thiếu gì. Bấm **Save** (hoặc Ctrl+S) — editor vẫn mở — hoặc **Save & close**.
6. Bấm **Play** → chọn bạn chơi vai ai và opening nào → **Start session**. Gõ hành động của nhân vật; Người Kể Chuyện sẽ kể. Lần sau, chính nút đó đổi thành **Continue** và mở lại session gần nhất.

Không cần chọn character card, không cần group chat, không cần cấu hình gì thêm.

## 3. Thư viện Truyện
Thư viện Truyện là dashboard quản lý, mở từ thanh trên cùng, menu đũa phép, `/storyline open`, hoặc nút **Library** trong Hub.

- **Thanh tiêu đề** — **New** (tạo mới), **Import** (file JSON) và ô chọn **Ngôn ngữ giao diện** (English / Tiếng Việt — hoặc `/storyline lang en|vi`).
- **Dải chat hiện tại** — một dòng: storyline đang chơi trong chat này kèm **Hub**, **New session**, **Detach**; hoặc *Normal chat* kèm **Attach…**.
- **Tìm kiếm** — theo tiêu đề, thể loại và pitch. Bộ lọc thể loại xuất hiện khi có từ hai thể loại trở lên.
- **Mỗi dòng** — ảnh banner, tiêu đề (chip *Playing* cho truyện đang chơi), thể loại · cast · opening · tiện ích · lần sửa cuối, **dòng phiên chơi** (*3 phiên · chơi 2 giờ trước*) khi truyện đã được chơi, và **Pitch** (2 dòng).
  - Truyện có kết cục còn hiện bạn đã thấy bao nhiêu kết cục, ví dụ *Kết cục 1/3*.
  - **Play** bắt đầu session đầu tiên (xem mục 5). Khi đã có session, nút đổi thành **Continue** — mở lại session gần nhất — và nút **+** bên cạnh để bắt đầu session mới.
  - Bấm vào chính thẻ để **sửa**.
  - **⋯** mở Sessions… / Edit / Duplicate / Export JSON / Delete. Esc hoặc bấm ra ngoài để đóng menu.
  - **Sessions…** liệt kê mọi lần chơi của truyện (tên, số tin nhắn, lần chơi cuối, dòng cuối) kèm **Open** và **Delete**. Session đang mở không xoá được từ đây.
- **Tin mới** — sau bản cập nhật có gì mới, một dải ngắn phía trên danh sách cho bạn biết. Bấm ✕ hoặc chơi truyện mẫu là dải đó ẩn luôn. Thư viện trống cũng có nút chơi truyện mẫu.
- Bản nhân bản và bản import được báo và tô sáng trong danh sách.

Xoá một storyline luôn hỏi trước. Mặc định chỉ định nghĩa truyện bị xoá — các session vẫn còn như chat SillyTavern bình thường, nằm dưới host card ẩn của truyện. Tick **Xoá luôn các phiên chơi đã lưu và thẻ ẩn của truyện** để xoá cả những thứ đó (chat đang mở lúc ấy cũng bị đóng).

## 4. Trình soạn thảo Storyline
Mở bằng **New** hoặc bấm vào một truyện. Phần đầu hiện banner, tiêu đề và các chip nhỏ (thể loại, số opening, cast, kích thước prompt, và **Unsaved** khi có thay đổi chưa lưu). Sáu tab, theo thứ tự bạn thường cần:

| Tab | Có gì |
| --- | --- |
| **Story** | Banner (bấm hoặc kéo-thả ảnh), **Title**, **Category**, **Language** (cũng định hướng tên NPC được sinh), **Pitch**, **World & Plot**, **Story Rules**, **Key Facts** |
| **Arc** (*Mạch truyện*) | **Openings**: đoạn kể mở màn của session. Nhiều cái → người chơi chọn ở màn Start; không có → truyện bắt đầu trống. Đổi thứ tự bằng ↑. **Milestones** và **Endings**: bí mật, bước ngoặt và những cách truyện khép lại (xem *Tab Arc* bên dưới) |
| **Cast** | Card **Player** mặc định cho `{{user}}`, và các **Characters** liên kết (xem mục 12) |
| **Narration** | **Narration Style** (người kể viết thế nào), **góc nhìn** mặc định, **nhãn người nói**, **Output Reminder** |
| **Extras** | Thu gọn được: **Linked Lorebooks**, **Add-ons** (+ Game mechanics, Add-ons reminder), **Context Budget** |
| **Check** | Danh sách **Readiness** (bấm một mục để nhảy tới field cần sửa), **Prompt Size** theo field, **Add-ons & Integrations** (✓ Sẵn sàng / ⚠ Nên cập nhật / ✗ Chưa cài / ✗ Đang tắt / ✗ Tự tắt theo extension bạn bè), **Export JSON**, id và ngày tạo/sửa |

Mọi field được gửi cho AI có chip **Sent to AI**; Pitch và gợi ý cho người chơi của cột mốc có chip **Players only**. Sự thật của cột mốc có chip **Sent to AI when reached** (gửi cho AI khi đã tới).

### Tab Arc: cột mốc và kết cục

AI biết bí mật thì sẽ lỡ miệng. Vì vậy đừng ghi bí mật vào World & Plot, Story Rules hay Key Facts: người kể đọc những ô đó ngay từ lượt đầu. Hãy đặt mỗi bí mật vào một **cột mốc** (*milestone*). Khi đó người kể chỉ biết khoảnh khắc mở ra nó, tới khi truyện đi tới nơi mới được cho biết sự thật. **Kết cục** (*ending*) hoạt động y như vậy và khép truyện lại. Cả hai đều tuỳ chọn; truyện không có thì chạy như trước giờ.

Cả hai nằm trong khối **Milestones and endings** (Cột mốc và kết cục); bấm vào tên khối để mở ra hay gập lại. Truyện chưa có mục nào thì khối này gập sẵn. Khi đã có mục, thanh ở đầu tab đếm số opening, cột mốc và kết cục; bấm vào mục nào thì nhảy tới danh sách đó.

Bấm vào một hàng để mở:

- **Title** — người chơi thấy trên thẻ khi đã tới. Không gửi cho AI.
- **Opens after** — *Anytime* (lúc nào cũng được), hoặc một cột mốc nằm phía trên. Khi cột mốc kia chưa tới, mục này hoàn toàn không có trong prompt. Kết cục mở được sau bất kỳ cột mốc nào.
- **Reached when** — một trong hai loại:
  - **A moment in the story** (một khoảnh khắc): sự kiện mở ra bí mật. **Viết khoảnh khắc, đừng viết đáp án**, vì AI đọc dòng này từ đầu. Nên: *{{user}} gặp riêng Hội trưởng và hỏi về ngọn đèn.* Đừng: *{{user}} biết được Hội trưởng đã dập tắt ngọn đèn.* Tốt nhất là việc người chơi làm: mở, hỏi, đi tới đâu đó.
  - **A stat reaches a value** (chỉ số chạm mức): nhân vật, một chỉ số dạng số, ≥ / ≤ / =, và giá trị, ví dụ *Lise · Trust ≥ 70*. Chỉ số là của [Character State](#17-tích-hợp-tuỳ-chọn), một extension riêng giữ bảng chỉ số cho từng nhân vật; bản thân Storyline không có chỉ số nào, nên lựa chọn này chỉ hiện khi Character State đang chạy. Chọn một người trong cast, *You (the player)*, hoặc gõ tên bất kỳ; ô chỉ số gợi ý các chỉ số dạng số trên bảng của nhân vật đó. Storyline tự so con số, AI không can dự. Nên bật sẵn add-on **World State** để người kể chuyện theo dõi con số.
- **The truth** — bí mật cần tiết lộ hoặc biến cố sẽ xảy ra. Với kết cục, hãy mô tả cảnh cuối.
- **Clues to plant** (tối đa 2.000 ký tự) — những gì được hé ra sớm. Mỗi cột mốc nên có một hai manh mối; không có thì người kể chẳng có gì để gợi, và bí mật từ trên trời rơi xuống.
- **Hint for the player** — một dòng hiện trong Story Hub khi mục này đang mở. Bỏ trống thì hiện "???".

**Khi vừa tới cột mốc**, người kể nhận sự thật ngay trong lời dặn viết cảnh cho một câu trả lời. Từ câu kế, sự thật trở thành điều đã biết và người kể mới thấy mốc tiếp theo cùng manh mối của nó.

Muốn cần hai điều kiện ("cô ấy tin bạn *và* chịu kể") thì nối chuỗi: một cột mốc chỉ số, rồi một cột mốc khoảnh khắc mở sau nó.

Hàng di chuyển bằng ↑ ↓, nhưng không bao giờ vượt lên trên cột mốc mà nó mở sau. Nút thùng rác xoá hàng, và hỏi trước nếu hàng đã có chữ. Những mục mở sau cột mốc bị xoá sẽ chuyển sang mở sau cột mốc cha của nó. Một storyline chứa tối đa 30 cột mốc và kết cục cộng lại, và mỗi lúc AI thấy tối đa 6 mục đang mở, ưu tiên mục nằm trên; hai chỗ trong đó luôn chừa cho kết cục đang mở. Tab **Check** liệt kê chỗ còn thiếu: hàng không bao giờ tới được là lỗi, thiếu sự thật là cảnh báo.

Truyện đang có người chơi vẫn sửa được: phiên chơi vẫn nhớ những gì đã tới dù bạn đổi tên hay đổi thứ tự. Xoá một hàng thì các phiên quên nó.

### Các field prompt, nói dễ hiểu

| Field | Vai trò trong prompt | Mặc định nếu để trống |
| --- | --- | --- |
| **Pitch** | Không gửi — hiện ở Thư viện và màn Start | — |
| **World & Plot** | Tiền đề thế giới, dưới tiêu đề "Story Context". Không ghi bí mật: bí mật nằm ở tab Arc | (không có block) |
| **Story Rules** | Thế giới vận hành ra sao, dưới "Story Guidelines" — thắng Narration Style khi mâu thuẫn | (không có block) |
| **Key Facts** | Sự thật luôn phải giữ, dưới "Important Story Facts" | (không có block) |
| **Narration Style** | Giọng kể, văn phong, nhịp và định dạng của Người Kể Chuyện (≤10k token, có trình soạn riêng) | Phong cách có sẵn |
| **Output Reminder** | Chỉ thị cuối cùng trước khi trả lời (độ dài, tracker, định dạng) | Lời nhắc có sẵn |

Narration Style và Output Reminder có thể override **theo chat** (mục 10).

**Mẫu thể loại.** Dưới Story Rules, ô chọn **+ Genre template…** thêm một đoạn ngắn, sửa được, cho một thể loại (Phiêu lưu, Đời thường, Mô phỏng cuộc sống, Trinh thám, Lãng mạn, Kinh dị, Hài): giọng điệu, nhịp truyện và kiểu tình huống hợp với thể loại đó. Đoạn mẫu được thêm vào cuối Story Rules, không bao giờ ghi đè nội dung đang có; chèn trùng thể loại chỉ hiện cảnh báo. Có thể kết hợp hai thể loại (Lãng mạn + Trinh thám) và sửa nội dung tuỳ ý. Mẫu chỉ tốn token khi còn nằm trong ô.

Quy ước của editor:

- Mọi ô văn bản dài có nút **mở rộng** — editor lớn với bộ đếm ký tự/token trực tiếp.
- **Save** ở đầu editor (hoặc **Ctrl+S** / **Cmd+S**) lưu và giữ editor mở; **Save & close** lưu rồi đóng. Close / Esc / × chỉ hỏi *Discard unsaved changes?* khi thật sự có thay đổi; reload trang khi còn chỉnh sửa chưa lưu thì trình duyệt sẽ hỏi lại.
- Trong trình soạn Narration Style, **Back** giữ nguyên chỉnh sửa (Save mới lưu).
- **Opening** có thể chuyển lên/xuống và nhân bản. Dòng **Cast** có thể chuyển lên/xuống — thứ tự là độ ưu tiên: khi ngân sách nhân vật thiếu chỗ, thẻ đứng trên được giữ trước.
- Mỗi **lorebook liên kết** có công tắc **On / Off**: Off vẫn giữ liên kết và cài đặt nhưng không gửi gì cho AI.
- **Banner**: thu nhỏ còn ≤512 px JPEG. Đổi banner rồi lưu sẽ cập nhật luôn avatar của truyện trong các session đã có.
- **Storyline cũ** còn chữ trong field *Plot (User)* cũ sẽ hiện ghi chú ở tab Story kèm nút **Merge into Pitch** (field đó trước giờ không hiển thị ở đâu và không gửi cho AI).

## 5. Bắt đầu một session
Bấm **Play** trên một dòng của thư viện — hoặc **+** khi truyện đã có session — (hoặc `/storyline new <title|id>`). Một màn **Start session** duy nhất hiện ra:

- **Pitch** của truyện, kèm banner, thể loại, và truyện có bao nhiêu bí mật, bao nhiêu kết cục. Kết cục đã thấy là sao được lấp. Tên thì không bao giờ hiện.
- **You play as** — persona của bạn hoặc bất kỳ character card nào (tìm kiếm được; card mặc định của truyện nằm trên cùng và được đánh dấu). Chọn card thì truyện gọi bạn bằng tên trên card, persona không được gửi kèm. Tin nhắn của bạn cũng mang tên và ảnh của card. Đổi người chơi giữa chừng thì chỉ tin mới đổi theo.
- **Opening** — chọn một opening của truyện (có xem trước) hoặc **Blank start**.
- **Start session** tạo chat; **Cancel** không tạo gì cả.

Phía sau, một **host card** ẩn mang tên truyện giữ chat (nội dung card không bao giờ dùng trong prompt), và chat được tạo **đúng một lần**, tên `<Tên Truyện> #<N>`.

**Attach** (`/storyline attach <title|id>`, hoặc *Attach…* trong Thư viện) gắn storyline vào chat **hiện tại**, giữ toàn bộ lịch sử. Nếu truyện có nhiều opening và chat đang trống, một picker hiện ra (*Start blank* để bỏ qua).

**Detach** (`/storyline detach`, hoặc Hub → Advanced → Detach from this chat) hỏi xác nhận rồi xoá metadata Storyline và trả lại tên cũ cho câu trả lời của AI; chat và lịch sử vẫn còn. Chat đã gắn truyện từ trước bản 0.5.1 thì câu trả lời lấy tên nhân vật của chat.

## 6. Chơi: Người Kể Chuyện làm gì

Gõ nhân vật của bạn làm gì; assistant hồi đáp bằng văn xuôi thuật chuyện — địa điểm, sự kiện, NPC, hội thoại trong ngoặc kép. Cụ thể, mỗi lần generation, extension dựng lại toàn bộ prompt theo thứ tự:

1. Danh tính người kể + chỉ thị góc nhìn
2. Story Context (mạch truyện AI)
3. Truths Now Known và Story Milestones — các sự thật đã biết, rồi cảnh vừa tới hoặc các mục đang mở kèm manh mối (nếu có)
4. Story Guidelines
5. Linked Lorebooks — mỗi lorebook liên kết có entry khớp là một block `Lorebook: <tên>`
6. Chỉ thị của các tiện ích đang bật (Story Functions)
7. Important Story Facts (reminder)
8. **Người chơi** — card người chơi của bạn, hoặc persona khi bạn không chọn card; không bao giờ gửi cả hai
9. **Nhân vật liên quan** — cast được nhắc trong cửa sổ gần đây
10. **NPC đã biết** — tên mà truyện đã ghi
11. Story Memories (nếu Memory Keeper bật)
12. Các block World State (nếu World State bật)
13. Chỉ thị xúc xắc (nếu Dice Roller bật)
14. Lịch sử câu chuyện — marker xúc xắc bị gạch; mỗi lần chạy tool hiện thành một ghi chú ngắn ở thì quá khứ *(System record, not story text…)* kèm kết quả của từng tool nhưng không kèm tham số; lệnh gọi tool mà AI gõ thành chữ trong câu trả lời (dòng `name({...}) => …`) bị xoá
15. Một system message cuối chứa luật output — Output Reminder, nhắc lại dòng góc nhìn và, khi có tiện ích bật, Add-ons reminder

Mọi thứ khác giữ nguyên SillyTavern bản gốc: streaming, abort, regenerate, swipe, sửa tin nhắn, branch. **Swipe** viết lại câu trả lời đang bị swipe (câu cũ không bị gửi lại cho model). Macro trong tin nhắn cũ (`{{roll}}`, `{{setvar}}`…) không bao giờ bị chạy lại. Chip "Narrator" trên tin nhắn chỉ là hiển thị (`message.name`), không bao giờ nằm trong nội dung.

### Cột mốc và kết cục khi đang chơi

Truyện có thì bạn không cần làm gì thêm: cứ chơi, chúng sẽ tới.

- **Tới một cột mốc** — một thẻ nhỏ mang tên cột mốc hiện phía trên câu trả lời kể về nó, kèm bạn đã đi tới đâu (*Cột mốc 1/3*, đếm theo thứ tự bạn tới). Bấm vào thẻ để mở **Hành trình** (*Journey*) trong Hub. Một câu trả lời tới nhiều nhất một cột mốc. Dòng *Tool calls* của SillyTavern cho lần đó được ẩn đi, trừ khi nó là dòng cuối của chat: khi đó câu trả lời của nó đã mất, và có thể bạn muốn xoá luôn dòng này.
- **Tới sớm quá** — **⋯ → Chưa tới đâu, rút lại** trên thẻ. Người kể quên lại sự thật. Chữ của câu trả lời không đổi, nên hãy sửa hoặc swipe nếu nó đã nói lộ.
- **AI bỏ sót** — mở Hub, tìm gợi ý trong phần **Journey** (*Hành trình*), chọn **⋯ → Truyện đã tới đoạn này rồi**. Hộp xác nhận mới hiện tên cột mốc, nên tên chỉ lộ khi chính bạn đi tìm.
- **Kết cục** — một thẻ lớn dưới cảnh cuối: truyện dài bao nhiêu tin nhắn, bạn tới được bao nhiêu cột mốc, và đã thấy những kết cục nào tính tới giờ. **Chơi lại** mở màn Start; **Chơi tiếp** thu gọn thẻ để bạn viết tiếp. Mỗi phiên chỉ tới một kết cục, và sau đó không còn gì được hé lộ nữa.
- **Sao** — số kết cục đã thấy được đếm theo từng truyện, hiện thành sao ở màn Start, Hub và thẻ kết cục (ở Thư viện là con số). Sao lấp từ trái sang nên không bao giờ cho biết bạn còn thiếu kết cục nào. Xoá phiên thì sao vẫn còn.

Swipe, xoá tin và tạo branch đều chạy đúng như bạn nghĩ: cột mốc đã tới thuộc về tin nhắn, nên bỏ tin đó là rút lại.

## 7. Story Hub
Nút cạnh ô nhập chat (chỉ hiện trong chat Storyline) mở dashboard của session hiện tại. Badge hiện số NPC đã ghi (ẩn khi chưa có). Trạng thái cảnh báo nghĩa là có tiện ích đang bật nhưng model không gọi được tool.

- **Phần đầu** — banner, tiêu đề, thể loại · tên session, chip (góc nhìn, tiện ích đang bật, world state, cảnh báo không có function calling).
- **Hành động** — Edit, Library, New session.
- Ba tab (Hub nhớ tab đang xem trong lúc còn mở):
  - **Session** — **Journey** (chỉ khi truyện có cột mốc hoặc kết cục: những gì đã tới, bấm vào để nhảy tới tin nhắn đó; gợi ý cho những gì đang mở; còn giấu bao nhiêu; kết cục đã thấy; và công tắc ẩn thẻ cột mốc trong chat, áp dụng cho mọi truyện), **Prompt budget** (thanh so sánh block truyện và lịch sử chat với cửa sổ context thật của model; **Measure** dựng prompt ngay mà không gửi gì), **Perspective**, và **Add-ons** (chỉ khi truyện có tiện ích): mỗi tiện ích một dòng kèm công tắc; icon ⓘ cho biết tiện ích làm gì.
  - **Cast** — thẻ người chơi + nhân vật liên kết, và **Story NPCs** (chỉ khi dùng name generator hoặc đã có NPC).
  - **Advanced** — **This chat's prompt overrides**, **Diagnostics** (**Prompt debug**, **NPC data**) và **Detach from this chat**.
- Xem mục 8–12 cho từng phần.

## 8. Góc nhìn (perspective)

Chọn ngôi 1, ngôi 2 (mặc định) hay ngôi 3 — theo từng chat. Đổi từ Hub hoặc:

```
/storyline perspective 1
/storyline perspective 2
/storyline perspective 3
```

Hiệu lực từ tin nhắn kế tiếp và giữ nguyên sau khi restart.

## 9. Add-ons

Mỗi storyline có thể thêm các **tiện ích** có sẵn (Editor → Extras → Add-ons). Chọn một mode là thêm tiện ích: **Off by default** / **On by default** (người chơi bật/tắt theo chat trong Hub) hoặc **Always on** (khoá bật). **Remove** gỡ tiện ích khỏi storyline.

| Tiện ích | Thêm vào cái gì | Cần |
| --- | --- | --- |
| **Character Name Generator** | AI tự đặt tên phù hợp qua tool thật (`generate_character_name`) và truyện ghi lại thành NPC | Model hỗ trợ tool calling (có fallback text, kém tin cậy hơn trên reasoning model) |
| **World State** | Sheet sống, scene và giờ thế giới được chiếu vào context | Extension [Character State](#17-tích-hợp-tuỳ-chọn) |
| **Dice Roller** | Chỉ thị khi nào/cách gieo xúc xắc; marker xúc xắc không bao giờ quay lại prompt | Extension [Dice Weaver](#17-tích-hợp-tuỳ-chọn) |
| **Memory Keeper** | Block context "Story Memories" với recall theo tầng | Extension [Memory Weaver](#17-tích-hợp-tuỳ-chọn) |

Mỗi tiện ích còn hỗ trợ **chỉ thị tuỳ chỉnh** (≤500 token); **Game mechanics** và **Add-ons reminder** cho toàn truyện nằm ở Extras → Add-ons. Thiếu extension bạn bè, tiện ích chỉ đơn giản là không hoạt động — truyện chạy y như trước, không có section rác, và không chỉ dẫn nào của tiện ích đó được gửi cho AI. Lựa chọn bật/tắt của người chơi trong Hub vẫn được giữ, nên tiện ích tự chạy ngay khi extension có mặt.

Dòng tiện ích trong editor và Hub hiện cái gì đang thiếu, kèm nút sửa một chạm:

| Trạng thái | Nghĩa là | Nút |
|---|---|---|
| **Chưa cài** (*Not installed*) | SillyTavern này chưa cài extension bạn bè | **Cài đặt** — mở hộp cài extension của chính SillyTavern, điền sẵn URL repo (bạn vẫn bấm xác nhận, có thể chọn branch hoặc cài cho mọi user) |
| **Đang tắt** (*Disabled*) | Đã cài nhưng đang tắt trong bảng Extensions | **Bật** — hỏi xác nhận rồi bật lại; SillyTavern tải lại trang |
| **Nên cập nhật** (*Outdated*) | Đã cài và chạy được, nhưng cũ hơn phiên bản tối thiểu (mục 17) — có thể thiếu một số tính năng | **Cập nhật** — hỏi xác nhận, tải bản mới nhất rồi tải lại trang |
| **Tự tắt** (*Switched off*) | Đã cài và đã load, nhưng tự tắt trong cài đặt riêng của nó | — bật trong cài đặt của extension đó |

**Khi không có function calling** (model không hỗ trợ, hoặc *Enable function calling* đang tắt trong AI Response Configuration), chỉ Name Generator tạm dừng, và nút cạnh ô nhập chat báo cảnh báo cho nó. Phần còn lại chuyển sang các thẻ chữ ngắn AI viết ở cuối câu trả lời, bạn không nhìn thấy: cột mốc, xúc xắc, thay đổi chỉ số và đồng hồ (hai thứ sau cần Character State 3.7.3 trở lên). Model có hỗ trợ thì cứ bật function calling: cột mốc và xúc xắc chạy đều hơn hẳn ([MODELS.vi.md](MODELS.vi.md) cho thấy hơn bao nhiêu, theo từng model).

## 10. Prompt tuỳ chỉnh theo chat
Hub → **This chat's prompt overrides** (thu gọn; tự mở khi đang có override), chỉ cho chat này:

- **Narration Style** (≤10k token) — thay phong cách kể của storyline.
- **Output Reminder** (≤500 token) — thay output reminder của storyline.

Lưu field rỗng (hoặc text trùng với giá trị hiện tại của storyline) sẽ thu về **follows storyline** — update của tác giả truyện tự lan tới, trừ khi người chơi override tường minh. Giới hạn token chỉ áp cho override thật.

## 11. Story NPCs

Khi Character Name Generator đặt tên một nhân vật, tên đó (kèm các thuộc tính giới tính/văn hoá/phong cách/ngữ cảnh do AI cung cấp) được ghi vào biến cục bộ `storylineState` của chat — isolate theo chat, nằm trong file chat, xem được bằng `/setvar` hoặc `/storyline data`.

Panel **Story NPCs** trong Hub (hiện khi truyện dùng name generator hoặc đã có NPC) liệt kê chúng (tìm kiếm được, có marker `[tracked]` khi Character State đang track NPC đó) và cho xoá từng entry. NPC đã biết được chèn vào prompt dưới dạng danh sách gọn (giới hạn 30).

## 12. Cast liên kết & độ liên quan
Tab **Cast** liên kết character card dưới dạng tham chiếu nhẹ. **Add characters** mở picker có tìm kiếm và avatar — tích nhiều card cùng lúc. Mỗi dòng cast là một dòng gọn:

- avatar · tên · **Always** (luôn có trong prompt) · **Full** (nguyên card, không cắt) · ▾ (alias và ghi chú cho truyện) · xoá.
- Ô lọc giúp tìm nhanh khi cast đông. Card bị thiếu (đổi tên/xoá) được đánh dấu và bỏ qua.

Cách hoạt động ở mỗi lần generate:

- Cửa sổ truyện gần đây (N tin nhắn cuối, N = *Name scan* ở Extras → Context Budget) được quét tìm tên/alias. Chỉ nhân vật khớp — cộng những nhân vật bật **Always** — được nạp (có cache) và chèn vào.
- Mỗi block nhân vật bị cắt theo *Tokens per character*; tổng bị giới hạn bởi *Total character tokens*.
- **Full** tắt cả hai giới hạn **cho riêng nhân vật đó**: description, personality, scenario và các entry lorebook nhúng (đang bật) của card được chèn nguyên văn. Dòng cast hiện chi phí token thật. Nâng context của model nếu cần — `/storyline debug` hiện chip đỏ khi cửa sổ vẫn quá nhỏ. Card Full không bao giờ bị planner cắt và không ăn budget của các nhân vật khác.
- `{{char}}` trong card hoặc ghi chú của một nhân vật là tên nhân vật đó; `{{user}}` là người chơi.
- Card người chơi luôn được gửi trọn. Chỉ khi prompt không vừa mới bị cắt theo *Tokens per character*.
- Card người chơi **không bao giờ** bị quét như cast; host card **không bao giờ** được resolve thành thực thể.
- Panel **Cast** trong Hub hiện người chơi (có nút **Change** cho chat này), nhân vật liên kết, alias, ghi chú và nút seed 🌱 (khi có Character State).

**Linked Lorebooks** (tab Extras) — liên kết file World Info của SillyTavern thay vì copy nội dung (tối đa 10, không trùng). Chế độ **Smart** chèn entry khi key của nó xuất hiện trong 12 tin nhắn gần nhất, theo đúng luật khớp của SillyTavern: phân biệt hoa/thường và khớp nguyên từ theo từng entry hoặc theo cài đặt chung (mặc định của SillyTavern là khớp chuỗi con, nên key tiếng Nhật/Trung vẫn khớp), key `/regex/flags`, `{{user}}`/`{{char}}` trong key, secondary key với bốn chế độ logic, và xác suất (chỉ khi bật *use probability*). Entry constant luôn được chèn. Chế độ **Full** chèn mọi entry đang bật. Mỗi lorebook có giới hạn token — entry có **order cao nhất** được giữ trước. Tiêu đề entry (comment) không bao giờ được gửi. Trong chat Storyline, World Info không bao giờ tự kích hoạt qua SillyTavern — block này là đường duy nhất. Lưu file World Info là áp dụng từ tin nhắn tiếp theo (không cần F5).

## 13. Lệnh slash

```
/storyline                          — trạng thái: tên truyện, góc nhìn, opening (mặc định)
/storyline open                     — mở Thư viện Truyện
/storyline new <title|id>           — bắt đầu session mới (màn Start session)
/storyline attach <title|id>        — gắn storyline vào chat hiện tại (có confirm nếu đang gắn)
/storyline detach                   — gỡ sau khi xác nhận (chat trở lại bình thường)
/storyline perspective 1|2|3        — đặt góc nhìn thuật chuyện
/storyline seedcast                 — seed cứng toàn bộ cast vào Character State (bỏ gate tiện ích)
/storyline data                     — trình xem NPC: danh sách + JSON thô
/storyline debug                    — debug prompt: thanh budget, từng block có nút Copy riêng, Copy toàn bộ prompt
/storyline lang en|vi               — đổi ngôn ngữ giao diện Storyline (alias: language)
```

Tìm storyline theo id hoặc tiêu đề (không phân biệt hoa thường); nếu không có tiêu đề nào khớp đúng, dùng tiêu đề đầu tiên có chứa đoạn chữ đó. Mọi đường đều có toastr phản hồi.

## 14. Debug prompt
`/storyline debug` (hoặc Hub → **Prompt debug**) cho thấy chính xác Người Kể Chuyện sẽ nhận gì:

- **Chip đầu trang** — số block, trạng thái world state / xúc xắc / ký ức / lorebook, card người chơi, chip đỏ **Context overflow** nếu prompt vẫn lớn hơn cửa sổ.
- **Prompt budget** — block truyện và lịch sử so với cửa sổ prompt **thật** của model (với API chat completion là context size của chat completion, trừ độ dài câu trả lời). Khi prompt sắp tràn, các block ưu tiên thấp bị cắt theo thứ tự cố định (NPC → nhân vật phụ → lorebook → directory → ký ức → sự thật cũ → scene/giờ → thực thể phụ của world state) và prompt mang ghi chú `## Prompt Budget`. Ba sự thật mới nhất và các cột mốc đang mở không bao giờ bị cắt.
- **Prompt blocks (theo thứ tự)** — mỗi block thu gọn được, có số token và nút **Copy** riêng, rồi tới lịch sử chat và luật output cuối.
- **Milestones and endings** (chỉ khi truyện có) — đã tới bao nhiêu và cách đây bao lâu. **Show spoilers** liệt kê từng mục kèm điều kiện, giá trị chỉ số hiện tại và sự thật.
- **Runtime** — người chơi, override theo chat, tiện ích đang bật, nhân vật trong cảnh, kho NPC, lorebook, và các dòng cho extension bạn bè đang có mặt (cái nào thiếu/tắt được gộp vào một dòng *Unavailable*).
- **Copy full prompt** — prompt đúng như API nhận (cũng in ra console).

Dry run (bộ đếm token, PromptManager) vẫn chạy override nên số đếm chính xác. Nếu dựng prompt truyện bị lỗi, generation sẽ **dừng kèm thông báo lỗi** thay vì lặng lẽ gửi prompt mặc định của SillyTavern.

## 15. Nhập / Xuất

Mỗi storyline xuất thành file JSON (Thư viện → ⋯ → Export JSON, hoặc Editor → Check → Export JSON — bao gồm cả chỉnh sửa chưa lưu). Import coi file thuần là **data**: parse bằng `JSON.parse`, chuẩn hoá theo schema, và gán **id mới** — import hai lần không bao giờ ghi đè. Character card không bao giờ bị nhúng vào file xuất; nhân vật liên kết giữ dạng tham chiếu. Banner (data URL), cột mốc và kết cục đi kèm bản xuất; các kết cục bạn đã thấy thì không.

**Tự viết storyline hoặc nhờ AI viết:** định dạng file đầy đủ, prompt dán sẵn cho AI và file mẫu có trong [IMPORT_FORMAT.vi.md](IMPORT_FORMAT.vi.md).

## 16. Dữ liệu nằm ở đâu

| Dữ liệu | Vị trí |
| --- | --- |
| Định nghĩa storyline (kèm banner) | `settings.json` → `extension_settings.storyline` |
| Trạng thái session (truyện gắn, góc nhìn, override, công tắc tiện ích) | metadata key `storyline` của chat |
| Cột mốc và kết cục đã tới | trên chính các tin nhắn (trong file chat) |
| Kết cục đã thấy, công tắc thẻ cột mốc, và tin mới đã xem | `settings.json` → `extension_settings.storyline` |
| Story NPCs | biến cục bộ chat `storylineState` (trong file chat) |
| Host cards | character card thường, cờ nội bộ `storyline-host-<id>`, nội dung không bao giờ được dùng |

Detach xoá metadata key và trả lại tên cũ cho câu trả lời của AI. Xoá storyline vẫn giữ nguyên các chat, trừ khi bạn tick tuỳ chọn dọn dẹp trong hộp xác nhận. Tất cả được lưu trong SillyTavern của bạn.

## 17. Tích hợp tuỳ chọn

Cả ba tích hợp đều là extension tuỳ chọn, cài độc lập. Storyline chỉ đọc chúng qua `globalThis` API đã tài liệu hoá và không bao giờ import trực tiếp.

Phiên bản tối thiểu mà bản này được xây dựng cho: **Character State 3.1.0**, **Dice Weaver 0.6.0**, **Memory Weaver 0.10.1**. Bản cũ hơn vẫn chạy, nhưng hiện *⚠ Nên cập nhật* kèm nút **Cập nhật** (mục 9).

### Character State → *World State*

- Khi tiện ích bật và Character State đã cài, context người kể có thêm: **World Runtime State** (player sheet đứng đầu, rồi cast liên quan, rồi thực thể always-inject — đều cắt theo budget, kèm section `Custom:` thu gọn BFS và notes), một **Character State Directory** (một dòng gọn cho mỗi sheet chưa được chèn, dạy AI đọc bằng `state_get`), **Current Scene**, và **World Time**.
- **Seeding**: sheet của cast liên kết được tạo tự động (idempotent, không bao giờ đè state đã chơi) khi session bắt đầu, khi chat mở, khi editor save, hoặc thủ công qua Hub 🌱 / `/storyline seedcast`. Sheet `{{user}}` của bạn không bao giờ được seed ngầm.
- **Thay đổi state không bao giờ ngầm diễn ra**: AI chỉ sửa state qua đường cập nhật có kiểm tra của chính Character State: tool khi có function calling, còn không thì thẻ chữ (`<STATE_UPDATE>` và `<TIME>`), được ẩn khỏi chat. Văn xuôi không bao giờ tự chuyển thành thay đổi state.
- Không có Character State: không section, không crash. Không có Storyline: Character State không bị đụng.

### Dice Weaver → *Dice Roller*

- Storyline thêm lớp *khi nào gieo* (chỉ hành động bất định và có ý nghĩa) và lớp *cách gieo* theo mode: chỉ thị Function Call khi dùng được tool, tag `<roll>` khi không, hoặc chỉ thị forced-roll nguyên văn cho trigger từ khoá. Tool `roll_dice` thuộc về Dice Weaver và hoạt động trong chat Storyline.
- `stripDiceMarkers` đảm bảo marker xúc xắc không bao giờ quay lại prompt qua history.
- Luật xúc xắc theo nhân vật cấu hình trong Dice Weaver áp dụng khi AI truyền đúng tên nhân vật liên kết (trigger từ khoá theo nhân vật bị giới hạn ở trigger toàn cục trong chat Storyline — giới hạn đã biết).

### Memory Weaver → *Memory Keeper*

- Memory Weaver nén chat thành các entry trí nhớ trong nền. Vì prompt override của Storyline xoá bỏ việc chèn thông thường của nó, tiện ích này chiếu lại trí nhớ đã lưu thành block **Story Memories**.
- Memory Weaver bản mới (recall API) tự chạy vector query và tự gói budget (chặn chờ tối đa 400 ms); bản cũ dùng fallback theo tầng: sự kiện được nhắc trong cảnh gần nhất trước, rồi core memories, rồi một mỏ neo recency nhỏ (~1000 token, entry cắt còn 200 ký tự). Sự kiện cốt lõi cũ vẫn được nhặt trong chat rất dài.
- AI không bao giờ tự ghi memories; bạn xem/sửa trong dashboard riêng của Memory Weaver (`/memories`).

## 18. Giới hạn

- **Group chat** không host được Storyline (Người Kể Chuyện là một pipeline thuật chuyện đơn, không phải chọn lượt nói).
- **API text completion**: prompt override là văn xuôi thuần (bỏ qua instruct-mode wrapping); CFG guidance ≠ 1 không được override. Function calling cần API chat completion; trên text API các tiện ích dùng thẻ chữ thay thế (mục 9).
- **Bảng token PromptManager** (kiểu OpenAI) hiển thị số đếm trước override — chỉ là thẩm mỹ.
- **Không mô phỏng nền**: truyện chỉ tiến triển khi bạn gửi tin nhắn hoặc kích hoạt generation.
- **Cột mốc giữ được bí mật, không giữ được trí tưởng tượng của AI.** Người kể không được cho biết sự thật sớm, nhưng vẫn có thể tự bịa một đáp án trước khi bạn tới nơi. Gặp vậy thì swipe.
- **Model không gọi được tool** (và API text completion) biết sự thật chậm một câu: câu trả lời dừng ở ngưỡng cửa, câu kế tiếp mới kể cảnh đó.
- **AI quyết định khi nào khoảnh khắc đã tới**, và nó có thể nhầm. *Rút lại* và *Truyện đã tới đoạn này rồi* sinh ra để lo chuyện đó.
- **Cột mốc chỉ số** cần Character State và một chỉ số dạng số; thiếu thì nó chờ, và tab **Check** nói rõ thiếu gì. Bạn vẫn đánh dấu tay được.
- **Linked lorebook** không hỗ trợ chèn theo position/depth, đệ quy, khớp vector, scan depth riêng từng entry, sticky/cooldown hay inclusion group.
- **Budget token** là ước lượng có trọng số theo hệ chữ (~4 ký tự/token với tiếng Anh; tiếng Việt, Trung, Nhật, Hàn và các hệ chữ khác tính nhiều hơn) — cố ý, không async tokenizer trong đường nóng.
- **Session cũ**: chat tạo trước luồng đặt tên single-file có thể còn file mồ côi `<host> - <timestamp>` (xoá tay); dense map công tắc tiện ích giữ tiện ích thêm sau ở trạng thái off tới khi tạo session mới.
- Đệ quy tool-call bị chặn bởi `RECURSE_LIMIT` (5) của SillyTavern; fallback text của name generator kế thừa API/preset hiện tại và có thể fail trên reasoning model có budget hoàn thành nhỏ.

## 19. FAQ & xử lý sự cố

**Icon sách vàng không xuất hiện.** Kiểm tra console trình duyệt (F12) tìm `[Storyline]`; xác nhận Storyline có trong danh sách và đang bật ở panel Extensions → **Manage extensions**; reload bằng F5 (cache ES module rất dai).

**Assistant trả lời có nhãn kiểu `Name:`.** Model đang trôi khỏi luật output. Thử Narration Style mạnh hơn, override Output Reminder, hoặc nhắc nó một lần trong chat.

**Luật văn phong trong preset không có tác dụng.** Truyện gửi prompt riêng, thay cho prompt của preset. Hãy đặt luật vào **Narration Style** của truyện (Editor → **Narration**), hoặc Story Hub → **Advanced** nếu chỉ dùng cho một chat. Luật nào AI hay bỏ qua thì thêm vào **Output Reminder** ở cùng chỗ: phần này gửi sau cùng, ngay trước câu trả lời, nên có sức nặng hơn. Output Reminder riêng sẽ thay bản có sẵn, nên nhớ giữ lại những dòng có sẵn bạn vẫn cần (ô trong Story Hub đã điền sẵn).

**Prompt không có nhân vật của tôi.** Chỉ nhân vật **được nhắc gần đây** (hoặc đánh dấu *Always include*) được chèn. Xem `/storyline debug` → Runtime → *Characters in scene* và block **Relevant Characters**: nhân vật hoặc không khớp, hoặc bị cắt theo budget, hoặc card đã bị xoá (tab Check của editor đánh dấu card bị thiếu).

**Tôi Start session nhưng chat không có greeting.** Bạn đã chọn **Blank start**, hoặc truyện không có opening — hãy tự gõ nước đi đầu tiên. Cancel ở màn Start thì không tạo gì cả.

**Có cảnh báo AI đã viết lệnh gọi tool thành chữ trong truyện.** Model gõ một lệnh kiểu `state_update({...}) => OK` vào câu trả lời thay vì dùng giao diện tool. Không có gì chạy nên không có gì được cập nhật — hãy swipe để tạo lại. Những dòng như vậy cũng bị xoá khỏi lịch sử gửi cho AI, để model không học theo.

**Swipe/regenerate hơi lạ với xúc xắc.** Kết quả xúc xắc đến từ tool/thẻ riêng của Dice Weaver; Storyline gạch marker khỏi history ở mỗi lần dựng lại. Nếu thấy marker cũ, reload (F5).

**Override theo chat của tôi "biến mất".** Override thu về *follow storyline* khi lưu rỗng hoặc trùng text hiện tại của storyline — đó là tính năng lan truyền update của tác giả, không phải bug.

**Sheet trong Character State trống với session mới.** Sheet được seed từ starting state của card lúc session bắt đầu / chat mở / editor save. Card không có starting state thì được báo cáo — không bao giờ tự bịa. Dùng Hub 🌱 hoặc `/storyline seedcast` để seed tay.

**World Time hiện ghi chú bootstrap.** Đồng hồ chưa khởi tạo; AI sẽ đặt giờ ở câu trả lời đầu tiên có thời gian trôi qua.

**Đồng hồ hoặc chỉ số không đổi.** AI phải tự báo từng thay đổi, và nó có thể quên. Nhiều model để yên đồng hồ khi câu trả lời chỉ dài một hai phút; chuyện đó bình thường. Nếu cảnh dài hay vết thương cũng bị bỏ qua: cho model suy nghĩ (*Reasoning Effort* mức medium), bật *Enable function calling* (cả hai ở AI Response Configuration), cập nhật Character State, rồi thử model mạnh hơn. Số đo ở [MODELS.vi.md](MODELS.vi.md). Lúc nào bạn cũng sửa tay được chỉ số trên sheet hoặc đồng hồ.

**Nên dùng model nào?** Xem [MODELS.vi.md](MODELS.vi.md): những model đã thử với extension này, cài đặt và kết quả của chúng.

**Truyện đã tới đoạn đó mà không thấy thẻ.** AI không báo. Vào Hub → **Journey** → **⋯ → Truyện đã tới đoạn này rồi**. Nếu không thấy thẻ cột mốc nào cả, kiểm tra công tắc *Hiện thẻ cột mốc trong chat* ở cùng chỗ.

**AI nói lộ bí mật sớm.** Nó đọc được ở đâu đó: tìm trong World & Plot, Story Rules, Key Facts, opening, character card, lorebook liên kết, hoặc trong chính câu chữ của *Reached when* và manh mối. `/storyline debug` cho thấy chính xác đã gửi gì.

**Cột mốc chỉ số mãi không mở.** `/storyline debug` → **Milestones and endings** → **Show spoilers** hiện giá trị nó đọc được, hoặc vì sao không đọc được (chưa có sheet, không có chỉ số tên đó, không phải số).

**Thiếu một mục trong Hub.** Journey chỉ hiện khi storyline có cột mốc hoặc kết cục; Add-ons chỉ hiện khi storyline có tiện ích; Story NPCs chỉ hiện khi dùng name generator hoặc đã có NPC.

**Banner mới không hiện ở chat cũ.** Lưu storyline sau khi đổi banner — avatar truyện được cập nhật khi lưu; reload (F5) nếu trình duyệt vẫn hiện ảnh cache.
