using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class FavoriteFoodConfiguration : IEntityTypeConfiguration<FavoriteFood>
{
    public void Configure(EntityTypeBuilder<FavoriteFood> builder)
    {
        builder.ToTable("FavoriteFoods", table => table.HasCheckConstraint(
            "CK_FavoriteFoods_Kind",
            "([FoodID] IS NOT NULL AND [PreferenceName] IS NULL AND [NormalizedPreferenceName] IS NULL) OR ([FoodID] IS NULL AND [PreferenceName] IS NOT NULL AND [NormalizedPreferenceName] IS NOT NULL)"));

        builder.HasKey(ff => ff.FavoriteFoodID);

        builder.HasIndex(ff => new { ff.UserID, ff.FoodID })
            .IsUnique()
            .HasFilter("[FoodID] IS NOT NULL");

        builder.Property(ff => ff.PreferenceName).HasMaxLength(100);
        builder.Property(ff => ff.NormalizedPreferenceName).HasMaxLength(100)
            .UseCollation("Latin1_General_100_BIN2");
        builder.HasIndex(ff => new { ff.UserID, ff.NormalizedPreferenceName })
            .IsUnique()
            .HasFilter("[NormalizedPreferenceName] IS NOT NULL");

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
