using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class OTPVerificationConfiguration : IEntityTypeConfiguration<OTPVerification>
{
    public void Configure(EntityTypeBuilder<OTPVerification> builder)
    {
        builder.ToTable("OTPVerifications");

        builder.HasKey(o => o.OTPID);

        builder.Property(o => o.OTPCode)
            .IsRequired()
            .HasMaxLength(10)
            .IsUnicode(false);

        builder.Property(o => o.Purpose)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(o => o.ExpiredAt)
            .IsRequired();

        builder.Property(o => o.IsUsed)
            .HasDefaultValue(false);

        builder.Property(o => o.CreatedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.HasOne(o => o.User)
            .WithMany(u => u.OTPVerifications)
            .HasForeignKey(o => o.UserID)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
