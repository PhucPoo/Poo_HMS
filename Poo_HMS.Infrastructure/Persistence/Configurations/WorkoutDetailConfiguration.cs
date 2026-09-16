using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class WorkoutDetailConfiguration : IEntityTypeConfiguration<WorkoutDetail>
{
    public void Configure(EntityTypeBuilder<WorkoutDetail> builder)
    {
        builder.ToTable("WorkoutDetails");

        builder.HasKey(wd => wd.WorkoutDetailID);

        builder.Property(wd => wd.Calories)
            .HasPrecision(7, 2);

        builder.Property(wd => wd.CreatedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.HasOne(wd => wd.Workout)
            .WithMany(w => w.WorkoutDetails)
            .HasForeignKey(wd => wd.WorkoutID)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(wd => wd.Exercise)
            .WithMany(e => e.WorkoutDetails)
            .HasForeignKey(wd => wd.ExerciseID)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
