using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Poo_HMS.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddAiKnowledgeMessages : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "AiKnowledgeMessages",
                columns: table => new
                {
                    AiKnowledgeMessageID = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Question = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    Answer = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Keywords = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    IsActive = table.Column<bool>(type: "bit", nullable: false, defaultValue: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "GETDATE()")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AiKnowledgeMessages", x => x.AiKnowledgeMessageID);
                });

            migrationBuilder.InsertData(
                table: "AiKnowledgeMessages",
                columns: new[] { "AiKnowledgeMessageID", "Answer", "CreatedAt", "IsActive", "Keywords", "Question" },
                values: new object[,]
                {
                    { 1, "Bạn có thể xây dựng bữa ăn đa dạng với rau củ, trái cây, thực phẩm giàu đạm và nguồn tinh bột phù hợp; điều chỉnh khẩu phần theo nhu cầu và tình trạng sức khỏe của mình. Nếu bạn có bệnh lý hoặc chế độ ăn đặc biệt, hãy hỏi chuyên gia y tế.", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), true, "dinh dưỡng, ăn uống, bữa ăn, cân bằng, thực phẩm", "Ăn uống thế nào để cân bằng dinh dưỡng?" },
                    { 2, "Nhu cầu nước khác nhau tùy cơ thể, mức độ vận động, thời tiết và tình trạng sức khỏe. Hãy uống nước đều đặn và chú ý cảm giác khát; nếu bạn có bệnh lý cần hạn chế nước, hãy làm theo hướng dẫn của bác sĩ.", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), true, "nước, uống nước, hydrat hóa, khát, lượng nước", "Uống bao nhiêu nước mỗi ngày?" },
                    { 3, "Hãy bắt đầu bằng hoạt động nhẹ phù hợp với thể lực, tăng thời lượng hoặc cường độ từ từ và dành thời gian nghỉ ngơi. Dừng tập nếu thấy đau hoặc khó chịu bất thường; nếu có bệnh lý hay chưa chắc về mức độ vận động phù hợp, hãy hỏi chuyên gia y tế.", new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), true, "tập luyện, tập thể dục, vận động, thể thao, an toàn", "Làm sao bắt đầu tập luyện an toàn?" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_AiKnowledgeMessages_IsActive",
                table: "AiKnowledgeMessages",
                column: "IsActive");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AiKnowledgeMessages");

        }
    }
}
