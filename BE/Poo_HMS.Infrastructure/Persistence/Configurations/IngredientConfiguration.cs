using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class IngredientConfiguration : IEntityTypeConfiguration<Ingredient>
{
    public void Configure(EntityTypeBuilder<Ingredient> builder)
    {
        builder.ToTable("Ingredients");

        builder.HasKey(i => i.IngredientID);

        builder.Property(i => i.IngredientName)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(i => i.Unit)
            .HasMaxLength(50);

        builder.Property(i => i.Description)
            .HasMaxLength(500);

        builder.Property(i => i.CaloriesPer100g)
            .HasPrecision(8, 2);

        builder.Property(i => i.NutritionSource)
            .HasMaxLength(200);

        builder.Property(i => i.CreatedAt)
            .HasDefaultValueSql("GETDATE()");
    }
}
