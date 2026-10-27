
## Trợ lý chat AI

Trợ lý tra cứu các cặp câu hỏi–trả lời trong bảng `AiKnowledgeMessages` của SQL Server; không cần API key hay kết nối dịch vụ AI bên ngoài. Chạy migration để tạo bảng và thêm dữ liệu kiến thức mẫu:

```powershell
dotnet ef database update --project Poo_HMS.Infrastructure --startup-project Poo_HMS.API
```

Mỗi bản ghi gồm câu hỏi mẫu (`Question`), câu trả lời (`Answer`), từ khóa bổ sung tùy chọn (`Keywords`) và trạng thái hoạt động (`IsActive`). Có thể thêm kiến thức bằng cách chèn bản ghi mới vào bảng; trợ lý chỉ trả lời khi tìm được nội dung phù hợp, nếu không sẽ thông báo chưa có câu trả lời trong kho dữ liệu.

Ví dụ thêm một cặp hỏi–đáp:

```sql
INSERT INTO AiKnowledgeMessages (Question, Answer, Keywords, IsActive)
VALUES (N'...', N'...', N'từ khóa 1, từ khóa 2', 1);
```

## Mục tiêu sức khỏe

Trang hồ sơ tải danh mục mục tiêu và mục tiêu đang chọn từ API; lựa chọn được lưu vào `UserGoals`, không dùng dữ liệu mẫu phía frontend. Chạy migration để thêm cân nặng mục tiêu và các lựa chọn ban đầu:

```powershell
dotnet ef database update --project Poo_HMS.Infrastructure --startup-project Poo_HMS.API
```
