using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class WaterLogConfiguration : IEntityTypeConfiguration<WaterLog>
{
    public void Configure(EntityTypeBuilder<WaterLog> builder)
    {
        builder.ToTable("WaterLogs");

        builder.HasKey(w => w.WaterLogID);

        builder.Property(w => w.LogDate)
            .IsRequired();

        builder.Property(w => w.AmountML)
            .IsRequired();

        builder.Property(w => w.CreatedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.HasOne(w => w.User)
            .WithMany(u => u.WaterLogs)
            .HasForeignKey(w => w.UserID)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
