using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class UserAllergyConfiguration : IEntityTypeConfiguration<UserAllergy>
{
    public void Configure(EntityTypeBuilder<UserAllergy> builder)
    {
        builder.ToTable("UserAllergies");

        builder.HasKey(ua => ua.UserAllergyID);

        builder.HasIndex(ua => new { ua.UserID, ua.AllergyID })
            .IsUnique();

        builder.Property(ua => ua.Severity)
            .HasMaxLength(50);

        builder.Property(ua => ua.Notes)
            .HasMaxLength(500);

        builder.Property(ua => ua.CreatedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.HasOne(ua => ua.User)
            .WithMany(u => u.UserAllergies)
            .HasForeignKey(ua => ua.UserID)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(ua => ua.Allergy)
            .WithMany(a => a.UserAllergies)
            .HasForeignKey(ua => ua.AllergyID)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
