using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class MealPlanConfiguration : IEntityTypeConfiguration<MealPlan>
{
    public void Configure(EntityTypeBuilder<MealPlan> builder)
    {
        builder.ToTable("MealPlans");

        builder.HasKey(mp => mp.MealPlanID);

        builder.Property(mp => mp.PlanDate)
            .IsRequired();

        builder.Property(mp => mp.TotalCalories)
            .HasPrecision(7, 2);

        builder.Property(mp => mp.TotalProtein)
            .HasPrecision(6, 2);

        builder.Property(mp => mp.TotalCarb)
            .HasPrecision(6, 2);

        builder.Property(mp => mp.TotalFat)
            .HasPrecision(6, 2);

        builder.Property(mp => mp.MealPlanScore)
            .HasPrecision(5, 2);

        builder.Property(mp => mp.Notes)
            .HasMaxLength(500);

        builder.Property(mp => mp.Status)
            .IsRequired()
            .HasMaxLength(20)
            .HasDefaultValue("Pending");

        builder.Property(mp => mp.RejectionReason)
            .HasMaxLength(1000);

        builder.Property(mp => mp.CreatedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.HasOne(mp => mp.User)
            .WithMany(u => u.MealPlans)
            .HasForeignKey(mp => mp.UserID)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
