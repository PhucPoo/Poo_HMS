using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class LikeConfiguration : IEntityTypeConfiguration<Like>
{
    public void Configure(EntityTypeBuilder<Like> builder)
    {
        builder.ToTable("Likes");

        builder.HasKey(l => l.LikeID);

        builder.Property(l => l.Reaction)
            .IsRequired()
            .HasMaxLength(20)
            .HasDefaultValue("like");

        builder.HasIndex(l => new { l.PostID, l.UserID })
            .IsUnique();

        builder.Property(l => l.CreatedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.HasOne(l => l.Post)
            .WithMany(p => p.Likes)
            .HasForeignKey(l => l.PostID)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(l => l.User)
            .WithMany(u => u.Likes)
            .HasForeignKey(l => l.UserID)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
