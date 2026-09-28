using Poo_HMS.Application.Users.DTOs;

namespace Poo_HMS.Application.Users.Interfaces;

public interface IAdminUserService
{
    Task<UserResultDto> GetUserAccountAsync(int userId, CancellationToken cancellationToken = default);

    Task<UserResultDto> GetUserDetailAsync(int userId, CancellationToken cancellationToken = default);

    Task<UserResultDto> SearchUsersAsync(string keyword, CancellationToken cancellationToken = default);

    Task<UserResultDto> FilterUsersAsync(UserFilterDto filter, CancellationToken cancellationToken = default);

    Task<UserResultDto> LockAccountAsync(int userId, CancellationToken cancellationToken = default);

    Task<UserResultDto> UnlockAccountAsync(int userId, CancellationToken cancellationToken = default);

    Task<UserResultDto> DeactivateAccountAsync(int userId, CancellationToken cancellationToken = default);

    Task<UserResultDto> DeleteAccountAsync(int userId, CancellationToken cancellationToken = default);

    Task<UserResultDto> ChangeRoleAsync(int userId, ChangeRoleRequestDto request, CancellationToken cancellationToken = default);

    Task<UserResultDto> GetUserActivitiesAsync(int userId, CancellationToken cancellationToken = default);
}
