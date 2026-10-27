using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class UserGoalConfiguration : IEntityTypeConfiguration<UserGoal>
{
    public void Configure(EntityTypeBuilder<UserGoal> builder)
    {
        builder.ToTable("UserGoals");

        builder.HasKey(ug => ug.UserGoalID);

        builder.Property(ug => ug.TargetCalories)
            .HasPrecision(7, 2);

        builder.Property(ug => ug.TargetWeightKg)
            .HasPrecision(5, 2);

        builder.Property(ug => ug.ProteinPercent)
            .HasPrecision(5, 2);

        builder.Property(ug => ug.CarbPercent)
            .HasPrecision(5, 2);

        builder.Property(ug => ug.FatPercent)
            .HasPrecision(5, 2);

        builder.Property(ug => ug.StartDate)
            .IsRequired();

        builder.Property(ug => ug.Status)
            .IsRequired()
            .HasMaxLength(20)
            .HasDefaultValue("Active");

        builder.Property(ug => ug.CreatedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.HasOne(ug => ug.User)
            .WithMany(u => u.UserGoals)
            .HasForeignKey(ug => ug.UserID)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(ug => ug.Goal)
            .WithMany(g => g.UserGoals)
            .HasForeignKey(ug => ug.GoalID)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
