using Poo_HMS.Application.Users.DTOs;

namespace Poo_HMS.Application.Users.Interfaces;

public interface IUserService
{
    Task<UserResultDto> GetProfileAsync(int userId, CancellationToken cancellationToken = default);

    Task<UserResultDto> UpdateProfileAsync(int userId, UpdateProfileRequestDto request, CancellationToken cancellationToken = default);

    Task<UserResultDto> UpdateDisplayNameAsync(int userId, UpdateDisplayNameRequestDto request, CancellationToken cancellationToken = default);

    Task<UserResultDto> UpdateUsernameAsync(int userId, UpdateUsernameRequestDto request, CancellationToken cancellationToken = default);

    Task<UserResultDto> UpdateEmailAsync(int userId, UpdateEmailRequestDto request, CancellationToken cancellationToken = default);

    Task<UserResultDto> ChangePasswordAsync(int userId, ChangePasswordDto request, CancellationToken cancellationToken = default);

    Task<UserResultDto> UpdateAvatarAsync(int userId, UpdateAvatarRequestDto request, CancellationToken cancellationToken = default);

    Task<UserResultDto> GetAccountStatusAsync(int userId, CancellationToken cancellationToken = default);

    Task<UserResultDto> GetAccountCreationDateAsync(int userId, CancellationToken cancellationToken = default);

    Task<UserResultDto> GetEmailVerificationInfoAsync(int userId, CancellationToken cancellationToken = default);

    Task<UserResultDto> DeleteAccountAsync(int userId, CancellationToken cancellationToken = default);

    Task<UserResultDto> LogoutAsync(int userId, CancellationToken cancellationToken = default);

    Task<UserResultDto> GetPersonalActivityHistoryAsync(int userId, CancellationToken cancellationToken = default);

    Task<UserResultDto> GetPrivacySettingsAsync(int userId, CancellationToken cancellationToken = default);

    Task<UserResultDto> UpdatePrivacySettingsAsync(int userId, PrivacySettingsDto request, CancellationToken cancellationToken = default);

    Task<UserResultDto> GetLoginSessionsAsync(int userId, CancellationToken cancellationToken = default);

    Task<UserResultDto> LogoutOtherDevicesAsync(int userId, CancellationToken cancellationToken = default);

    Task<UserResultDto> DeactivateAccountAsync(int userId, CancellationToken cancellationToken = default);

    Task<UserResultDto> ReactivateAccountAsync(ReactivateAccountRequestDto request, CancellationToken cancellationToken = default);
}
