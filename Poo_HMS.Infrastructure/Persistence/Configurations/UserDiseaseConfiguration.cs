using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class UserDiseaseConfiguration : IEntityTypeConfiguration<UserDisease>
{
    public void Configure(EntityTypeBuilder<UserDisease> builder)
    {
        builder.ToTable("UserDiseases");

        builder.HasKey(ud => ud.UserDiseaseID);

        builder.HasIndex(ud => new { ud.UserID, ud.DiseaseID })
            .IsUnique();

        builder.Property(ud => ud.Notes)
            .HasMaxLength(500);

        builder.Property(ud => ud.CreatedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.HasOne(ud => ud.User)
            .WithMany(u => u.UserDiseases)
            .HasForeignKey(ud => ud.UserID)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(ud => ud.Disease)
            .WithMany(d => d.UserDiseases)
            .HasForeignKey(ud => ud.DiseaseID)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
