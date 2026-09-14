using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class FoodConfiguration : IEntityTypeConfiguration<Food>
{
    public void Configure(EntityTypeBuilder<Food> builder)
    {
        builder.ToTable("Foods");

        builder.HasKey(f => f.FoodID);

        builder.Property(f => f.FoodName)
            .IsRequired()
            .HasMaxLength(150);

        builder.Property(f => f.Description);

        builder.Property(f => f.Calories)
            .HasPrecision(7, 2);

        builder.Property(f => f.Protein)
            .HasPrecision(6, 2);

        builder.Property(f => f.Carb)
            .HasPrecision(6, 2);

        builder.Property(f => f.Fat)
            .HasPrecision(6, 2);

        builder.Property(f => f.Fiber)
            .HasPrecision(6, 2);

        builder.Property(f => f.VitaminA)
            .HasPrecision(6, 2);

        builder.Property(f => f.VitaminC)
            .HasPrecision(6, 2);

        builder.Property(f => f.VitaminD)
            .HasPrecision(6, 2);

        builder.Property(f => f.Calcium)
            .HasPrecision(6, 2);

        builder.Property(f => f.Iron)
            .HasPrecision(6, 2);

        builder.Property(f => f.Zinc)
            .HasPrecision(6, 2);

        builder.Property(f => f.Magnesium)
            .HasPrecision(6, 2);

        builder.Property(f => f.Image)
            .HasMaxLength(255)
            .IsUnicode(false);

        builder.Property(f => f.Difficulty)
            .HasMaxLength(50);

        builder.Property(f => f.IsActive)
            .HasDefaultValue(true);

        builder.Property(f => f.CreatedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.HasOne(f => f.FoodCategory)
            .WithMany(fc => fc.Foods)
            .HasForeignKey(f => f.CategoryID)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
