using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class FoodCategoryConfiguration : IEntityTypeConfiguration<FoodCategory>
{
    public void Configure(EntityTypeBuilder<FoodCategory> builder)
    {
        builder.ToTable("FoodCategories");

        builder.HasKey(fc => fc.CategoryID);

        builder.Property(fc => fc.CategoryName)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(fc => fc.Description)
            .HasMaxLength(500);

        builder.Property(fc => fc.CreatedAt)
            .HasDefaultValueSql("GETDATE()");
    }
}
