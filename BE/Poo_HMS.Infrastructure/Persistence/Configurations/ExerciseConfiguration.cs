using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class ExerciseConfiguration : IEntityTypeConfiguration<Exercise>
{
    public void Configure(EntityTypeBuilder<Exercise> builder)
    {
        builder.ToTable("Exercises");

        builder.HasKey(e => e.ExerciseID);

        builder.Property(e => e.ExerciseName)
            .IsRequired()
            .HasMaxLength(150);

        builder.Property(e => e.Description);

        builder.Property(e => e.MuscleGroup)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(e => e.CaloriesPerMinute)
            .HasPrecision(6, 2);

        builder.Property(e => e.Difficulty)
            .HasMaxLength(50);

        builder.Property(e => e.Image)
            .HasMaxLength(255)
            .IsUnicode(false);

        builder.Property(e => e.Link)
            .HasMaxLength(2048);

        builder.Property(e => e.IsActive)
            .HasDefaultValue(true);

        builder.Property(e => e.CreatedAt)
            .HasDefaultValueSql("GETDATE()");
    }
}
