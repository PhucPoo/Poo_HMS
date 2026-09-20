using Poo_HMS.Application.Users.DTOs;

namespace Poo_HMS.Application.Users.Interfaces;

public interface IAdminUserService
{
    // function GetUserAccountAsync - Admin: View basic user account profile
    Task<UserResultDto> GetUserAccountAsync(int userId, CancellationToken cancellationToken = default);

    // function GetUserDetailAsync - Admin: View comprehensive user details
    Task<UserResultDto> GetUserDetailAsync(int userId, CancellationToken cancellationToken = default);

    // function SearchUsersAsync - Admin: Search users by keyword
    Task<UserResultDto> SearchUsersAsync(string keyword, CancellationToken cancellationToken = default);

    // function FilterUsersAsync - Admin: Filter users by criteria
    Task<UserResultDto> FilterUsersAsync(UserFilterDto filter, CancellationToken cancellationToken = default);

    // function LockAccountAsync - Admin: Lock user account
    Task<UserResultDto> LockAccountAsync(int userId, CancellationToken cancellationToken = default);

    // function UnlockAccountAsync - Admin: Unlock user account
    Task<UserResultDto> UnlockAccountAsync(int userId, CancellationToken cancellationToken = default);

    // function DeactivateAccountAsync - Admin: Deactivate user account
    Task<UserResultDto> DeactivateAccountAsync(int userId, CancellationToken cancellationToken = default);

    // function DeleteAccountAsync - Admin: Delete user account
    Task<UserResultDto> DeleteAccountAsync(int userId, CancellationToken cancellationToken = default);

    // function ChangeRoleAsync - Admin: Change user role
    Task<UserResultDto> ChangeRoleAsync(int userId, ChangeRoleRequestDto request, CancellationToken cancellationToken = default);

    // function GetUserActivitiesAsync - Admin: View user activity summary
    Task<UserResultDto> GetUserActivitiesAsync(int userId, CancellationToken cancellationToken = default);
}
