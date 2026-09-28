using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class FoodIngredientConfiguration : IEntityTypeConfiguration<FoodIngredient>
{
    public void Configure(EntityTypeBuilder<FoodIngredient> builder)
    {
        builder.ToTable("FoodIngredients");

        builder.HasKey(fi => fi.FoodIngredientID);

        builder.HasIndex(fi => new { fi.FoodID, fi.IngredientID })
            .IsUnique();

        builder.Property(fi => fi.Quantity)
            .HasPrecision(10, 2);

        builder.Property(fi => fi.Unit)
            .HasMaxLength(50);

        builder.HasOne(fi => fi.Food)
            .WithMany(f => f.FoodIngredients)
            .HasForeignKey(fi => fi.FoodID)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(fi => fi.Ingredient)
            .WithMany(i => i.FoodIngredients)
            .HasForeignKey(fi => fi.IngredientID)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
