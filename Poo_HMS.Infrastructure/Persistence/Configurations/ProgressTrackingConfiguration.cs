using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class ProgressTrackingConfiguration : IEntityTypeConfiguration<ProgressTracking>
{
    public void Configure(EntityTypeBuilder<ProgressTracking> builder)
    {
        builder.ToTable("ProgressTrackings");

        builder.HasKey(p => p.ProgressID);

        builder.Property(p => p.Weight)
            .HasPrecision(5, 2);

        builder.Property(p => p.BMI)
            .HasPrecision(4, 2);

        builder.Property(p => p.BodyFat)
            .HasPrecision(5, 2);

        builder.Property(p => p.CaloriesBurned)
            .HasPrecision(7, 2);

        builder.Property(p => p.RecordedDate)
            .IsRequired();

        builder.Property(p => p.Notes)
            .HasMaxLength(500);

        builder.Property(p => p.CreatedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.HasOne(p => p.User)
            .WithMany(u => u.ProgressTrackings)
            .HasForeignKey(p => p.UserID)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
