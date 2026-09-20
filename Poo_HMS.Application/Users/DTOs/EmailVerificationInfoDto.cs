namespace Poo_HMS.Application.Users.DTOs;

public class EmailVerificationInfoDto
{
    public int UserID { get; set; }
    public string Email { get; set; } = null!;
    public bool IsEmailVerified { get; set; }
    public DateTime? LastOtpRequestedAt { get; set; }
    public DateTime? OtpExpiredAt { get; set; }
    public bool HasPendingVerification { get; set; }
}
