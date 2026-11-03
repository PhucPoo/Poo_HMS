using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class AiKnowledgeMessageConfiguration : IEntityTypeConfiguration<AiKnowledgeMessage>
{
    public void Configure(EntityTypeBuilder<AiKnowledgeMessage> builder)
    {
        builder.ToTable("AiKnowledgeMessages");

        builder.HasKey(message => message.AiKnowledgeMessageID);

        builder.Property(message => message.Question)
            .IsRequired()
            .HasMaxLength(500);

        builder.Property(message => message.Answer)
            .IsRequired();

        builder.Property(message => message.Keywords)
            .HasMaxLength(1000);

        builder.Property(message => message.Embedding)
            .HasColumnType("nvarchar(max)");

        builder.Property(message => message.EmbeddingModel)
            .HasMaxLength(100);

        builder.Property(message => message.EmbeddingContentHash)
            .HasMaxLength(64);

        builder.Property(message => message.IsActive)
            .HasDefaultValue(true);

        builder.Property(message => message.CreatedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.HasIndex(message => message.IsActive);

        builder.HasData(
            new AiKnowledgeMessage
            {
                AiKnowledgeMessageID = 1,
                Question = "Ăn uống thế nào để cân bằng dinh dưỡng?",
                Answer = "Bạn có thể xây dựng bữa ăn đa dạng với rau củ, trái cây, thực phẩm giàu đạm và nguồn tinh bột phù hợp; điều chỉnh khẩu phần theo nhu cầu và tình trạng sức khỏe của mình. Nếu bạn có bệnh lý hoặc chế độ ăn đặc biệt, hãy hỏi chuyên gia y tế.",
                Keywords = "dinh dưỡng, ăn uống, bữa ăn, cân bằng, thực phẩm",
                IsActive = true,
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new AiKnowledgeMessage
            {
                AiKnowledgeMessageID = 2,
                Question = "Uống bao nhiêu nước mỗi ngày?",
                Answer = "Nhu cầu nước khác nhau tùy cơ thể, mức độ vận động, thời tiết và tình trạng sức khỏe. Hãy uống nước đều đặn và chú ý cảm giác khát; nếu bạn có bệnh lý cần hạn chế nước, hãy làm theo hướng dẫn của bác sĩ.",
                Keywords = "nước, uống nước, hydrat hóa, khát, lượng nước",
                IsActive = true,
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new AiKnowledgeMessage
            {
                AiKnowledgeMessageID = 3,
                Question = "Làm sao bắt đầu tập luyện an toàn?",
                Answer = "Hãy bắt đầu bằng hoạt động nhẹ phù hợp với thể lực, tăng thời lượng hoặc cường độ từ từ và dành thời gian nghỉ ngơi. Dừng tập nếu thấy đau hoặc khó chịu bất thường; nếu có bệnh lý hay chưa chắc về mức độ vận động phù hợp, hãy hỏi chuyên gia y tế.",
                Keywords = "tập luyện, tập thể dục, vận động, thể thao, an toàn",
                IsActive = true,
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            });
    }
}
