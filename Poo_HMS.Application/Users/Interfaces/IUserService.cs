using Poo_HMS.Application.Users.DTOs;

namespace Poo_HMS.Application.Users.Interfaces;

public interface IUserService
{
    // function GetProfileAsync - View account information
    Task<UserResultDto> GetProfileAsync(int userId, CancellationToken cancellationToken = default);

    // function UpdateProfileAsync - Update personal information
    Task<UserResultDto> UpdateProfileAsync(int userId, UpdateProfileRequestDto request, CancellationToken cancellationToken = default);

    // function UpdateDisplayNameAsync - Update display name
    Task<UserResultDto> UpdateDisplayNameAsync(int userId, UpdateDisplayNameRequestDto request, CancellationToken cancellationToken = default);

    // function UpdateUsernameAsync - Update username
    Task<UserResultDto> UpdateUsernameAsync(int userId, UpdateUsernameRequestDto request, CancellationToken cancellationToken = default);

    // function UpdateEmailAsync - Update email and trigger verification OTP
    Task<UserResultDto> UpdateEmailAsync(int userId, UpdateEmailRequestDto request, CancellationToken cancellationToken = default);

    // function ChangePasswordAsync - Change account password
    Task<UserResultDto> ChangePasswordAsync(int userId, ChangePasswordRequestDto request, CancellationToken cancellationToken = default);

    // function UpdateAvatarAsync - Update avatar URL or path
    Task<UserResultDto> UpdateAvatarAsync(int userId, UpdateAvatarRequestDto request, CancellationToken cancellationToken = default);

    // function GetAccountStatusAsync - View account status
    Task<UserResultDto> GetAccountStatusAsync(int userId, CancellationToken cancellationToken = default);

    // function GetAccountCreationDateAsync - View account creation date
    Task<UserResultDto> GetAccountCreationDateAsync(int userId, CancellationToken cancellationToken = default);

    // function GetEmailVerificationInfoAsync - View email verification details
    Task<UserResultDto> GetEmailVerificationInfoAsync(int userId, CancellationToken cancellationToken = default);

    // function DeleteAccountAsync - Delete personal account
    Task<UserResultDto> DeleteAccountAsync(int userId, CancellationToken cancellationToken = default);

    // function LogoutAsync - Logout from current account session
    Task<UserResultDto> LogoutAsync(int userId, CancellationToken cancellationToken = default);

    // function GetPersonalActivityHistoryAsync - View personal activity history
    Task<UserResultDto> GetPersonalActivityHistoryAsync(int userId, CancellationToken cancellationToken = default);

    // function GetPrivacySettingsAsync - View account privacy settings
    Task<UserResultDto> GetPrivacySettingsAsync(int userId, CancellationToken cancellationToken = default);

    // function UpdatePrivacySettingsAsync - Manage account privacy settings
    Task<UserResultDto> UpdatePrivacySettingsAsync(int userId, PrivacySettingsDto request, CancellationToken cancellationToken = default);

    // function GetLoginSessionsAsync - View and manage login sessions
    Task<UserResultDto> GetLoginSessionsAsync(int userId, CancellationToken cancellationToken = default);

    // function LogoutOtherDevicesAsync - Logout from all other devices
    Task<UserResultDto> LogoutOtherDevicesAsync(int userId, CancellationToken cancellationToken = default);

    // function DeactivateAccountAsync - Request account deactivation
    Task<UserResultDto> DeactivateAccountAsync(int userId, CancellationToken cancellationToken = default);

    // function ReactivateAccountAsync - Reactivate deactivated account
    Task<UserResultDto> ReactivateAccountAsync(ReactivateAccountRequestDto request, CancellationToken cancellationToken = default);
}
