using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Persistence.Configurations;

public class UserChallengeConfiguration : IEntityTypeConfiguration<UserChallenge>
{
    public void Configure(EntityTypeBuilder<UserChallenge> builder)
    {
        builder.ToTable("UserChallenges");

        builder.HasKey(uc => uc.UserChallengeID);

        builder.HasIndex(uc => new { uc.UserID, uc.ChallengeID })
            .IsUnique();

        builder.Property(uc => uc.JoinedAt)
            .HasDefaultValueSql("GETDATE()");

        builder.Property(uc => uc.Progress)
            .HasPrecision(5, 2)
            .HasDefaultValue(0);

        builder.Property(uc => uc.Status)
            .IsRequired()
            .HasMaxLength(20)
            .HasDefaultValue("Joined");

        builder.HasOne(uc => uc.User)
            .WithMany(u => u.UserChallenges)
            .HasForeignKey(uc => uc.UserID)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(uc => uc.Challenge)
            .WithMany(c => c.UserChallenges)
            .HasForeignKey(uc => uc.ChallengeID)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
