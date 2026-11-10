using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class AiChatConversationConfiguration : IEntityTypeConfiguration<AiChatConversation>
{
    public void Configure(EntityTypeBuilder<AiChatConversation> builder)
    {
        builder.ToTable("AiChatConversations");

        builder.HasKey(conversation => conversation.AiChatConversationID);

        builder.Property(conversation => conversation.Title)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(conversation => conversation.MessagesJson)
            .IsRequired()
            .HasColumnType("nvarchar(max)");

        builder.Property(conversation => conversation.TotalTokens)
            .HasDefaultValue(0);

        builder.Property(conversation => conversation.CreatedAt)
            .HasDefaultValueSql("GETUTCDATE()");

        builder.Property(conversation => conversation.UpdatedAt)
            .HasDefaultValueSql("GETUTCDATE()");

        builder.HasOne<User>()
            .WithMany()
            .HasForeignKey(conversation => conversation.UserID)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(conversation => new { conversation.UserID, conversation.UpdatedAt });
    }
}
