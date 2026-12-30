# Model AI đã thử

[English](MODELS.md) · **Tiếng Việt**

**← [Về README](README.vi.md)**

Trang này nói về [Storyline](https://github.com/khangdh0202/SillyTavern-Storyline), [Character State](https://github.com/khangdh0202/SillyTavern-CharacterStats) và [Dice Weaver](https://github.com/khangdh0202/SillyTavern-DiceWeaver) chạy cùng nhau. Model chat completion nào cũng dùng được; đây là những model đã được đo thật.

## Tóm tắt

- **Bật *Enable function calling*** (AI Response Configuration). Có nó, cột mốc mở và xúc xắc được gieo đều hơn hẳn.
- **Cho model suy nghĩ**: bật *Request model reasoning*, *Reasoning Effort* mức **Medium**. Tắt suy nghĩ thì trả lời nhanh hơn nhưng quên nhiều hơn.
- **Model thì quên, extension thì không.** Extension chỉ ghi được những gì AI báo lại. Model nhỏ mà tắt suy nghĩ, rồi bỏ qua đồng hồ hay quên gieo xúc xắc, là do model; hãy chỉnh hai mục trên trước, rồi thử model mạnh hơn.

| Model | Nhận xét | Tật đã biết |
|---|---|---|
| **GLM 5.3 Flash** (`z-ai/glm-5.3-flash`) | ⭐ Đáng tin nhất: cảnh nào cũng kể, lần nào cũng gieo | Để yên đồng hồ khi nói chuyện ngắn. Không tắt suy nghĩ được |
| **Tencent HY 4.1 Flash** (`tencent/hy4.1-flash`) | Ghi chép kỹ nhất, nhưng chậm khi bật suy nghĩ | Đọc đi đọc lại sheet nhân vật. Tắt suy nghĩ thì không gieo xúc xắc lần nào |
| **DeepSeek V4.1 Flash** (`deepseek/deepseek-v4.1-flash-1214`) | Nhanh, và luôn gieo khi bật function calling | Đôi khi gieo xong là kết thúc, chưa kể cảnh: cứ gửi tin kế tiếp hoặc swipe. Hiếm khi trả về câu trống: swipe |

## Kết quả: chơi trọn buổi

Mỗi hàng là **3 buổi, mỗi buổi 8 lượt** trong SillyTavern thật, dùng cùng tám tin của người chơi: bắt chuyện với người lạ, lấy lòng tin, leo tháp mười phút, cạy khoá, ngã bị thương, ngủ tới sáng, tán gẫu, lẻn qua lính gác.

| Function calling | Suy nghĩ | Model | Có kể cảnh | Đồng hồ chạy | Đi mười phút | Ngủ một đêm | Vết thương vào sheet | Gieo xúc xắc | Mở cột mốc | Giây mỗi lượt |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **Bật** | Medium | GLM 5.3 Flash | 24/24 | 5/24 | 3/3 | 2/3 | 3/3 | 6/6 | 5/6 | 19 |
| **Bật** | Medium | HY 4.1 Flash | 23/24 | 12/24 | 3/3 | 3/3 | 3/3 | 6/6 | 6/6 | 42 |
| **Bật** | Medium | DeepSeek V4.1 Flash | 20/24 | 10/24 | 3/3 | 2/3 | 3/3 | 6/6 | 4/6 | 16 |
| **Bật** | Tắt | HY 4.1 Flash | 24/24 | 6/24 | 3/3 | 3/3 | 2/3 | 0/6 | 6/6 | 10 |
| **Bật** | Tắt | DeepSeek V4.1 Flash | 15/24 | 6/24 | 2/3 | 2/3 | 2/3 | 6/6 | 3/6 | 7 |
| Tắt | Medium | GLM 5.3 Flash | 24/24 | 15/24 | 2/3 | 3/3 | 3/3 | 6/6 | 2/6 | 19 |
| Tắt | Medium | HY 4.1 Flash | 22/24 | 22/24 | 2/3 | 3/3 | 3/3 | 4/6 | 3/6 | 71 |
| Tắt | Medium | DeepSeek V4.1 Flash | 24/24 | 9/24 | 1/3 | 1/3 | 2/3 | 3/6 | 1/6 | 11 |
| Tắt | Tắt | HY 4.1 Flash | 24/24 | 16/24 | 2/3 | 2/3 | 3/3 | 0/6 | 1/6 | 8 |
| Tắt | Tắt | DeepSeek V4.1 Flash | 24/24 | 8/24 | 3/3 | 2/3 | 2/3 | 0/6 | 2/6 | 7 |

Cách đọc:

- **Có kể cảnh**: câu trả lời có lời kể, không chỉ có thẻ xúc xắc hay lệnh gọi tool.
- **Đồng hồ chạy**: lượt nào trong truyện cũng tốn chút thời gian, nên lý tưởng là 24/24. Model chủ yếu bỏ qua những lượt chỉ dài một hai phút.
- **Đi mười phút / Ngủ một đêm**: đồng hồ nhích một khoảng hợp lý (10–90 phút, 3–25 giờ).
- **Gieo xúc xắc**: hai trong tám tin là hành động có rủi ro.
- **Mở cột mốc**: hai bí mật đầu của truyện mẫu *The Salt Ledger*.

Trong cả 240 lượt, không có thẻ ẩn nào (`<TIME>`, `<STATE_UPDATE>`, `<roll>`, `<milestone>`) lộ ra khung chat, và không thẻ xúc xắc nào dùng chỉ số không có trên sheet. 1 trong 49 thẻ ghi sai tên người gieo.

Khi **tắt** function calling, đồng hồ chạy thường xuyên hơn nhưng kém chính xác hơn: HY 4.1 Flash tắt suy nghĩ có lúc nhảy mấy tiếng liền, hoặc trừ lại HP cho cùng một vết thương ở các lượt sau. Đồng hồ và chỉ số nào bạn cũng sửa tay được.

## Kết quả: từng tình huống

Mỗi model chạy riêng mười lần cho mỗi tình huống, có function calling ở những chỗ cần. GLM và DeepSeek suy nghĩ mức Medium, HY tắt suy nghĩ.

| Tình huống | DeepSeek V4.1 Flash | GLM 5.3 Flash | HY 4.1 Flash |
|---|---:|---:|---:|
| Kể cảnh của cột mốc vừa tới | 10/10 | 10/10 | 6/10 |
| Kể trọn kết cục tác giả viết | 1/10 | 8/10 | 7/10 |
| Gieo đúng chỉ số và thang điểm (8/10 → +2) | 9/10 | 10/10 | 10/10 |
| Sheet không có số: vẫn gieo, không bịa số | 6/10 ¹ | 9/10 | 10/10 |
| Việc vặt (cửa không khoá): không gieo | 10/10 | 10/10 | 10/10 |

¹ Bốn lần còn lại không gieo.

## Đã thử thế nào

- **Khi nào**: tháng 12/2026, với các bản dựng sau đó thành Storyline 0.5.3, Character State 3.7.3 và Dice Weaver 0.7.1. Có một chỗ sửa sau 30 buổi chơi trọn (AI có thể ghi chỉ số vào thẻ chỉ dùng để giữ file lưu); bốn buổi nữa đã kiểm lại chỗ đó.
- **Ứng dụng**: SillyTavern 1.19.0 trên trình duyệt nhân Chromium, bật streaming, bật cả ba extension với cài đặt mặc định.
- **API**: OpenRouter kiểu chat completion, temperature 1, giới hạn trả lời 16.000 token (tính cả phần suy nghĩ). GLM ghim nhà cung cấp Z.AI.
- **"Tắt suy nghĩ"** là tắt *Request model reasoning* và để *Reasoning Effort* ở Minimum. GLM không nhận cài đặt này nên không có hàng đó.
- **Tool AI đã dùng trong các buổi chơi**: `story_milestone` (Storyline), `roll_dice` (Dice Weaver), `state_get`, `state_update`, `state_advance_time`, `state_add_effect`, `state_remove_effect` (Character State). Khi tắt function calling: các thẻ chữ ẩn.
- **Truyện**: *The Salt Ledger*, chơi bằng tiếng Anh. Chấm tự động từ file chat, đồng hồ và sheet.

Ba buổi mỗi hàng đủ để thấy tật của model, chưa đủ để xếp hạng những model sát nhau. Model và nhà cung cấp cũng thay đổi theo thời gian. API text completion chưa được thử.

Bạn đã thử model khác? Kể lại ở [GitHub Issues](https://github.com/khangdh0202/SillyTavern-Storyline/issues/new/choose): tên model, mức suy nghĩ, function calling bật hay tắt.
