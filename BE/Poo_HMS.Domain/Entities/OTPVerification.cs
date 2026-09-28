using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class OTPVerification : BaseEntity
{
    public int OTPID { get; set; }
    public int UserID { get; set; }
    public string OTPCode { get; set; } = null!;
    public string Purpose { get; set; } = null!;
    public DateTime ExpiredAt { get; set; }
    public bool IsUsed { get; set; }

    // Navigation
    public User User { get; set; } = null!;
}
