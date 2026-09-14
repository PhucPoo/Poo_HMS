using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class RestaurantFoodConfiguration : IEntityTypeConfiguration<RestaurantFood>
{
    public void Configure(EntityTypeBuilder<RestaurantFood> builder)
    {
        builder.ToTable("RestaurantFoods");

        builder.HasKey(rf => rf.RestaurantFoodID);

        builder.Property(rf => rf.Price)
            .HasPrecision(12, 2);

        builder.Property(rf => rf.IsAvailable)
            .HasDefaultValue(true);

        builder.Property(rf => rf.CreatedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.HasOne(rf => rf.Restaurant)
            .WithMany(r => r.RestaurantFoods)
            .HasForeignKey(rf => rf.RestaurantID)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(rf => rf.Food)
            .WithMany(f => f.RestaurantFoods)
            .HasForeignKey(rf => rf.FoodID)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
