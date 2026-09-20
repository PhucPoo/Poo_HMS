namespace Poo_HMS.Application.Users.DTOs;

public class UserResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = null!;
    public UserDto? Data { get; set; }
    public UserDetailDto? UserDetail { get; set; }
    public UserActivityDto? UserActivity { get; set; }
    public UserStatusDto? UserStatus { get; set; }
    public EmailVerificationInfoDto? EmailVerification { get; set; }
    public PrivacySettingsDto? PrivacySettings { get; set; }
    public IReadOnlyList<LoginSessionDto>? Sessions { get; set; }
    public IReadOnlyList<UserDto>? Users { get; set; }
    public string? OtpCode { get; set; }
}
