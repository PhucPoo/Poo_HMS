using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class HealthProfileConfiguration : IEntityTypeConfiguration<HealthProfile>
{
    public void Configure(EntityTypeBuilder<HealthProfile> builder)
    {
        builder.ToTable("HealthProfiles");

        builder.HasKey(h => h.HealthProfileID);

        builder.HasIndex(h => h.UserID)
            .IsUnique();

        builder.Property(h => h.Gender)
            .IsRequired()
            .HasMaxLength(10);

        builder.Property(h => h.Height)
            .HasPrecision(5, 2);

        builder.Property(h => h.Weight)
            .HasPrecision(5, 2);

        builder.Property(h => h.BMI)
            .HasPrecision(4, 2);

        builder.Property(h => h.BMR)
            .HasPrecision(7, 2);

        builder.Property(h => h.TDEE)
            .HasPrecision(7, 2);

        builder.Property(h => h.ActivityLevel)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(h => h.DietaryConditions)
            .HasMaxLength(2000);

        builder.Property(h => h.AvoidedIngredients)
            .HasMaxLength(2000);

        builder.Property(h => h.DietType)
            .HasMaxLength(50);

        builder.Property(h => h.FoodPreferences)
            .HasMaxLength(2000);

        builder.Property(h => h.CreatedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.HasOne(h => h.User)
            .WithOne(u => u.HealthProfile)
            .HasForeignKey<HealthProfile>(h => h.UserID)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
