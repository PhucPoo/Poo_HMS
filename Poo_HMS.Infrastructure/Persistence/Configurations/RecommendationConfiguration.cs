using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class RecommendationConfiguration : IEntityTypeConfiguration<Recommendation>
{
    public void Configure(EntityTypeBuilder<Recommendation> builder)
    {
        builder.ToTable("Recommendations");

        builder.HasKey(r => r.RecommendationID);

        builder.Property(r => r.Type)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(r => r.Reason)
            .HasMaxLength(500);

        builder.Property(r => r.Score)
            .HasPrecision(5, 2);

        builder.Property(r => r.Status)
            .IsRequired()
            .HasMaxLength(20)
            .HasDefaultValue("Pending");

        builder.Property(r => r.CreatedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.HasOne(r => r.User)
            .WithMany(u => u.Recommendations)
            .HasForeignKey(r => r.UserID)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(r => r.Food)
            .WithMany(f => f.Recommendations)
            .HasForeignKey(r => r.FoodID)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(r => r.Exercise)
            .WithMany(e => e.Recommendations)
            .HasForeignKey(r => r.ExerciseID)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
