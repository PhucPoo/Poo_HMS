using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class RestaurantConfiguration : IEntityTypeConfiguration<Restaurant>
{
    public void Configure(EntityTypeBuilder<Restaurant> builder)
    {
        builder.ToTable("Restaurants");

        builder.HasKey(r => r.RestaurantID);

        builder.Property(r => r.RestaurantName)
            .IsRequired()
            .HasMaxLength(150);

        builder.Property(r => r.Address)
            .IsRequired()
            .HasMaxLength(255);

        builder.Property(r => r.Phone)
            .HasMaxLength(20)
            .IsUnicode(false);

        builder.Property(r => r.Latitude)
            .HasPrecision(10, 8);

        builder.Property(r => r.Longitude)
            .HasPrecision(11, 8);

        builder.Property(r => r.Rating)
            .HasPrecision(3, 2)
            .HasDefaultValue(0);

        builder.Property(r => r.Image)
            .HasMaxLength(255)
            .IsUnicode(false);

        builder.Property(r => r.IsActive)
            .HasDefaultValue(true);

        builder.Property(r => r.CreatedAt)
            .HasDefaultValueSql("GETDATE()");
    }
}
