using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class MealPlanDetailConfiguration : IEntityTypeConfiguration<MealPlanDetail>
{
    public void Configure(EntityTypeBuilder<MealPlanDetail> builder)
    {
        builder.ToTable("MealPlanDetails");

        builder.HasKey(mpd => mpd.MealPlanDetailID);

        builder.Property(mpd => mpd.MealType)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(mpd => mpd.Quantity)
            .HasPrecision(5, 2)
            .HasDefaultValue(1);

        builder.Property(mpd => mpd.Calories)
            .HasPrecision(7, 2);

        builder.Property(mpd => mpd.Protein)
            .HasPrecision(6, 2);

        builder.Property(mpd => mpd.Carb)
            .HasPrecision(6, 2);

        builder.Property(mpd => mpd.Fat)
            .HasPrecision(6, 2);

        builder.Property(mpd => mpd.CreatedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.HasOne(mpd => mpd.MealPlan)
            .WithMany(mp => mp.MealPlanDetails)
            .HasForeignKey(mpd => mpd.MealPlanID)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(mpd => mpd.Food)
            .WithMany(f => f.MealPlanDetails)
            .HasForeignKey(mpd => mpd.FoodID)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
