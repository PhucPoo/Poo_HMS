using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class ReviewConfiguration : IEntityTypeConfiguration<Review>
{
    public void Configure(EntityTypeBuilder<Review> builder)
    {
        builder.ToTable("Reviews");

        builder.HasKey(rv => rv.ReviewID);

        builder.Property(rv => rv.Rating)
            .IsRequired();

        builder.Property(rv => rv.Comment);

        builder.Property(rv => rv.Status)
            .IsRequired()
            .HasMaxLength(20)
            .HasDefaultValue("Visible");

        builder.Property(rv => rv.CreatedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.HasOne(rv => rv.User)
            .WithMany(u => u.Reviews)
            .HasForeignKey(rv => rv.UserID)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(rv => rv.Food)
            .WithMany(f => f.Reviews)
            .HasForeignKey(rv => rv.FoodID)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
