using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class EventRSVPConfiguration : IEntityTypeConfiguration<EventRSVP>
{
    public void Configure(EntityTypeBuilder<EventRSVP> builder)
    {
        builder.ToTable("EventRSVPs");

        builder.HasKey(er => er.EventRSVPID);

        builder.HasIndex(er => new { er.EventID, er.UserID })
            .IsUnique();

        builder.Property(er => er.RSVPStatus)
            .IsRequired()
            .HasMaxLength(20)
            .HasDefaultValue("Going");

        builder.Property(er => er.CreatedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.HasOne(er => er.Event)
            .WithMany(e => e.EventRSVPs)
            .HasForeignKey(er => er.EventID)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(er => er.User)
            .WithMany(u => u.EventRSVPs)
            .HasForeignKey(er => er.UserID)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
