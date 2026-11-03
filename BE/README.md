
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
