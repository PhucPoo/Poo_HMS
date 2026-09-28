using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class RoleConfiguration : IEntityTypeConfiguration<Role>
{
    public void Configure(EntityTypeBuilder<Role> builder)
    {
        builder.ToTable("Roles");

        builder.HasKey(r => r.RoleID);

        builder.Property(r => r.RoleName)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(r => r.Description)
            .HasMaxLength(255);

        builder.Property(r => r.CreatedAt)
            .HasDefaultValueSql("GETDATE()");
        builder.HasData(
             new Role
             {
                 RoleID = 1,
                 RoleName = "User"
             },
             new Role
             {
                 RoleID = 2,
                 RoleName = "Admin"
             }
        );
    }
}
