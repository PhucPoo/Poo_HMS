using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class ResourceConfiguration : IEntityTypeConfiguration<Resource>
{
    public void Configure(EntityTypeBuilder<Resource> builder)
    {
        builder.ToTable("Resources");

        builder.HasKey(r => r.ResourceID);

        builder.Property(r => r.ResourceName)
            .IsRequired()
            .HasMaxLength(150);

        builder.Property(r => r.Description);

        builder.Property(r => r.ResourceType)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(r => r.FileUrl)
            .IsRequired()
            .HasMaxLength(255)
            .IsUnicode(false);

        builder.Property(r => r.ThumbnailUrl)
            .HasMaxLength(255)
            .IsUnicode(false);

        builder.Property(r => r.DownloadCount)
            .HasDefaultValue(0);

        builder.Property(r => r.IsActive)
            .HasDefaultValue(true);

        builder.Property(r => r.CreatedAt)
            .HasDefaultValueSql("GETDATE()");
    }
}
