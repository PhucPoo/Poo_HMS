
## Lưu đệm ảnh

Ảnh tĩnh do API phục vụ từ `wwwroot` được trình duyệt lưu đệm riêng trong tối đa một giờ
(`Cache-Control: private, max-age=3600`), giúp hạn chế tải lại khi chuyển trang. Ảnh có
thể vẫn còn trong cache đến hết thời gian này sau khi bị thay đổi hoặc xóa. Ảnh bài viết
mới được lưu với tên mới nên không dùng lại cache của ảnh cũ.

Ảnh từ các website bên ngoài phụ thuộc vào chính sách cache của website đó. Ảnh frontend
được phục vụ bởi máy chủ triển khai frontend, không phải API; cần cấu hình cache trên máy
chủ đó. Với các tệp build có tên chứa mã băm, có thể dùng thời gian cache dài và
`immutable`; với ảnh có URL cố định, nên dùng thời gian ngắn hơn hoặc đổi URL khi ảnh thay
đổi. Không lưu nội dung ảnh vào cookie.

## Trợ lý chat AI

Chat API dùng Ollama để phân tích ý định, tạo embedding tìm tài liệu và tổng hợp câu trả lời. Món ăn được lọc trực tiếp trong SQL Server theo protein, calories và danh mục; kiến thức được tìm theo độ tương đồng embedding trong `AiKnowledgeMessages`.

Cài Ollama và tải cả model chat lẫn model embedding:

```powershell
ollama pull qwen3:4b
ollama pull nomic-embed-text
dotnet ef database update --project Poo_HMS.Infrastructure --startup-project Poo_HMS.API
```

Mặc định Ollama chạy tại `http://localhost:11434`. Có thể đổi `Ollama:BaseUrl`, `Ollama:ChatModel` và `Ollama:EmbeddingModel` trong cấu hình ứng dụng. Các embedding của tài liệu được tạo khi tài liệu được tìm lần đầu và lưu cùng bản ghi; chạy migration để thêm cột embedding.

Mỗi bản ghi kiến thức gồm câu hỏi (`Question`), câu trả lời (`Answer`), từ khóa tùy chọn (`Keywords`) và trạng thái (`IsActive`). Thêm tài liệu bằng cách chèn bản ghi mới vào bảng; embedding của bản ghi mới sẽ tự được tạo khi tìm kiếm.

Ví dụ thêm một cặp hỏi–đáp:

```sql
INSERT INTO AiKnowledgeMessages (Question, Answer, Keywords, IsActive)
VALUES (N'...', N'...', N'từ khóa 1, từ khóa 2', 1);
```

## Mục tiêu sức khỏe

Trang hồ sơ tải danh mục mục tiêu và mục tiêu đang chọn từ API; lựa chọn được lưu vào `UserGoals`, không dùng dữ liệu mẫu phía frontend. Cân nặng mục tiêu là cân nặng dự kiến cho tháng tới. Hệ thống tính mức thay đổi bằng `TargetWeightKg - cân nặng hiện tại trong HealthProfile` và chỉ cho lưu khi kết quả nằm trong khoảng từ -5 đến +5 kg.

Chạy migration để cập nhật cấu trúc cơ sở dữ liệu:

```powershell
dotnet ef database update --project Poo_HMS.Infrastructure --startup-project Poo_HMS.API
```

## Gợi ý thực đơn theo cơ sở tri thức

Nút gợi ý thực đơn gọi `GET /api/meal-plans/user/{userId}/recommendations?planDate=yyyy-MM-dd`. API đọc HealthProfile, UserGoals, UserDiseases, UserAllergies và món ăn đang hoạt động cùng nguyên liệu; lọc món không phù hợp rồi trả tối đa năm thực đơn xếp theo điểm để người dùng chọn lưu. API `POST /api/meal-plans/user/{userId}/generate` vẫn được giữ cho client cũ và lưu phương án có điểm cao nhất.

Nút chấm điểm có thể đánh giá các món tự chọn trước khi lưu qua `POST /api/meal-plans/user/{userId}/score-preview`, với `planDate` và `items` như khi tạo thực đơn. Kết quả chỉ để xem, không lưu hoặc gửi duyệt; cần đăng nhập đúng tài khoản và có hồ sơ sức khỏe cùng mục tiêu đang hoạt động.

Điểm xếp hạng dùng `0.5 * S_goal + 0.4 * S_disease + 0.1 * S_balance`. `S_goal` đo mức gần kcal mục tiêu; `S_disease` đo mức gần tỷ lệ dinh dưỡng của bệnh đã khai báo sau khi loại món vi phạm từ khóa; `S_balance` so sánh tỷ lệ năng lượng P/C/F với 20/50/30. Hiện dữ liệu Food không có natri, đường bổ sung, cholesterol hoặc chất béo bão hòa, nên các quy tắc bệnh lý kết hợp từ khóa món/nguyên liệu với macro có sẵn; đây là gợi ý tham khảo, không phải tư vấn điều trị.

Thực đơn gợi ý có một món bữa sáng, bữa phụ, bữa trưa, bữa tối và tráng miệng; bữa trưa và bữa tối mỗi bữa kèm một món canh. Nếu còn thiếu kcal sau cấu trúc ban đầu, hệ thống bổ sung ngẫu nhiên vào bữa phụ hoặc tráng miệng, và tổng kcal của mỗi bữa này phải thấp hơn từng bữa trưa và tối. Không giới hạn tổng kcal tối đa cho từng bữa. Món canh chỉ được thêm vào bữa trưa hoặc bữa tối, mỗi bữa tối đa một món và một phần. Bữa phụ chỉ gồm trái cây hoặc đồ uống dinh dưỡng với tổng số lượng tối đa 2. Thực đơn chỉ có tối đa một món rau; món “Rau củ ngũ sắc” ở bữa tối có số lượng tối đa 2. Giao diện không có ô riêng cho món canh; món canh được thêm vào bữa trưa hoặc bữa tối từ danh sách món ăn. Khi người dùng thêm lại cùng một món vào cùng một bữa, hệ thống gộp thành một dòng và tăng `Quantity`.

Quy tắc nền được tham khảo từ:

- Tim mạch: [Vinmec - Chế độ ăn cho người bệnh tim mạch](https://www.vinmec.com/vie/bai-viet/che-do-cho-nguoi-benh-tim-mach-vi)
- Đái tháo đường: [Bệnh viện Trung ương Quân đội 108 - Dinh dưỡng cho người bệnh đái tháo đường](https://benhvien108.vn/dinh-duong-cho-nguoi-benh-dai-thao-duong.htm)
- Viêm loét dạ dày, tá tràng: [Bệnh viện Bạch Mai - Chế độ dinh dưỡng với bệnh nhân viêm loét dạ dày, tá tràng](https://bachmai.gov.vn/bai-viet/che-do-dinh-duong-voi-benh-nhan-viem-loet-da-day-da-trang?id=c80d68d2-6975-419d-a1d0-8072b406c3d0)
- Dị ứng: [Quyết định 3558/QĐ-BYT 2024](https://thuvienphapluat.vn/van-ban/The-thao-Y-te/Quyet-dinh-3558-QD-BYT-2024-Tai-lieu-Huong-dan-che-do-dinh-duong-benh-ly-he-tieu-hoa-648522.aspx)

Việc lọc dị ứng dựa trên tên dị ứng đã lưu và chuỗi tên món, mô tả hoặc nguyên liệu trong cơ sở dữ liệu. Do dữ liệu thành phần có thể thiếu hoặc chưa khai báo chất gây dị ứng chéo, người dùng vẫn cần kiểm tra nhãn sản phẩm và xác nhận với chuyên gia y tế.
