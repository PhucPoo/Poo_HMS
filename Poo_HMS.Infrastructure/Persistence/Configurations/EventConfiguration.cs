using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class EventConfiguration : IEntityTypeConfiguration<Event>
{
    public void Configure(EntityTypeBuilder<Event> builder)
    {
        builder.ToTable("Events");

        builder.HasKey(e => e.EventID);

        builder.Property(e => e.EventName)
            .IsRequired()
            .HasMaxLength(150);

        builder.Property(e => e.Description);

        builder.Property(e => e.EventDate)
            .IsRequired();

        builder.Property(e => e.Location)
            .HasMaxLength(255);

        builder.Property(e => e.Image)
            .HasMaxLength(255)
            .IsUnicode(false);

        builder.Property(e => e.Status)
            .IsRequired()
            .HasMaxLength(20)
            .HasDefaultValue("Upcoming");

        builder.Property(e => e.CreatedAt)
            .HasDefaultValueSql("GETDATE()");
    }
}
