using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class UserPointConfiguration : IEntityTypeConfiguration<UserPoint>
{
    public void Configure(EntityTypeBuilder<UserPoint> builder)
    {
        builder.ToTable("UserPoints");

        builder.HasKey(up => up.UserPointID);

        builder.HasIndex(up => up.UserID)
            .IsUnique();

        builder.Property(up => up.TotalPoints)
            .HasDefaultValue(0);

        builder.Property(up => up.WeeklyPoints)
            .HasDefaultValue(0);

        builder.Property(up => up.MonthlyPoints)
            .HasDefaultValue(0);

        builder.Property(up => up.UpdatedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.HasOne(up => up.User)
            .WithOne(u => u.UserPoint)
            .HasForeignKey<UserPoint>(up => up.UserID)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
