using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class WorkoutConfiguration : IEntityTypeConfiguration<Workout>
{
    public void Configure(EntityTypeBuilder<Workout> builder)
    {
        builder.ToTable("Workouts");

        builder.HasKey(w => w.WorkoutID);

        builder.Property(w => w.WorkoutDate)
            .IsRequired();

        builder.Property(w => w.DurationMinutes)
            .IsRequired();

        builder.Property(w => w.TotalCalories)
            .HasPrecision(7, 2);

        builder.Property(w => w.Notes)
            .HasMaxLength(500);

        builder.Property(w => w.CreatedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.HasOne(w => w.User)
            .WithMany(u => u.Workouts)
            .HasForeignKey(w => w.UserID)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
