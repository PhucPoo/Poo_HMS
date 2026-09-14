using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class FavoriteFoodConfiguration : IEntityTypeConfiguration<FavoriteFood>
{
    public void Configure(EntityTypeBuilder<FavoriteFood> builder)
    {
        builder.ToTable("FavoriteFoods");

        builder.HasKey(ff => ff.FavoriteFoodID);

        builder.HasIndex(ff => new { ff.UserID, ff.FoodID })
            .IsUnique();

        builder.Property(ff => ff.CreatedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.HasOne(ff => ff.User)
            .WithMany(u => u.FavoriteFoods)
            .HasForeignKey(ff => ff.UserID)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(ff => ff.Food)
            .WithMany(f => f.FavoriteFoods)
            .HasForeignKey(ff => ff.FoodID)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
