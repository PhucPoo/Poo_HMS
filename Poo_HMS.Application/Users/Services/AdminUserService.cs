using Poo_HMS.Application.Users.DTOs;
using Poo_HMS.Application.Users.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.Users.Services;

public class AdminUserService : IAdminUserService
{
    private readonly IUserRepository _userRepository;
    private readonly IRepository<Role> _roleRepository;
    private readonly IHealthProfileRepository _healthProfileRepository;
    private readonly IRepository<UserPoint> _userPointRepository;
    private readonly IWorkoutRepository _workoutRepository;
    private readonly IMealPlanRepository _mealPlanRepository;
    private readonly IProgressRepository _progressRepository;
    private readonly IWaterLogRepository _waterLogRepository;
    private readonly IRepository<Post> _postRepository;
    private readonly IRepository<Comment> _commentRepository;

    public AdminUserService(
        IUserRepository userRepository,
        IRepository<Role> roleRepository,
        IHealthProfileRepository healthProfileRepository,
        IRepository<UserPoint> userPointRepository,
        IWorkoutRepository workoutRepository,
        IMealPlanRepository mealPlanRepository,
        IProgressRepository progressRepository,
        IWaterLogRepository waterLogRepository,
        IRepository<Post> postRepository,
        IRepository<Comment> commentRepository)
    {
        _userRepository = userRepository;
        _roleRepository = roleRepository;
        _healthProfileRepository = healthProfileRepository;
        _userPointRepository = userPointRepository;
        _workoutRepository = workoutRepository;
        _mealPlanRepository = mealPlanRepository;
        _progressRepository = progressRepository;
        _waterLogRepository = waterLogRepository;
        _postRepository = postRepository;
        _commentRepository = commentRepository;
    }

    // function GetUserAccountAsync - Admin: View basic user account profile
    public async Task<UserResultDto> GetUserAccountAsync(int userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdWithRoleAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        return Success("User account retrieved successfully.", MapToDto(user));
    }

    // function GetUserDetailAsync - Admin: View comprehensive user details
    public async Task<UserResultDto> GetUserDetailAsync(int userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdWithRoleAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        var healthProfile = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        var userPoint = await _userPointRepository.FirstOrDefaultAsync(p => p.UserID == userId, cancellationToken);

        var detail = new UserDetailDto
        {
            UserID = user.UserID,
            FullName = user.FullName,
            Email = user.Email,
            Phone = user.Phone,
            Avatar = user.Avatar,
            RoleID = user.RoleID,
            RoleName = user.Role.RoleName,
            Status = user.Status,
            IsEmailVerified = user.IsEmailVerified,
            CreatedAt = user.CreatedAt,
            UpdatedAt = user.UpdatedAt,

            // HealthProfile entity properties
            HealthProfileID = healthProfile?.HealthProfileID,
            Age = healthProfile?.Age,
            Gender = healthProfile?.Gender,
            Height = healthProfile?.Height,
            Weight = healthProfile?.Weight,
            BMI = healthProfile?.BMI,
            BMR = healthProfile?.BMR,
            TDEE = healthProfile?.TDEE,
            ActivityLevel = healthProfile?.ActivityLevel,

            // UserPoint entity properties
            UserPointID = userPoint?.UserPointID,
            TotalPoints = userPoint?.TotalPoints,
            WeeklyPoints = userPoint?.WeeklyPoints,
            MonthlyPoints = userPoint?.MonthlyPoints
        };

        return new UserResultDto
        {
            Success = true,
            Message = "User details retrieved successfully.",
            UserDetail = detail
        };
    }

    // function SearchUsersAsync - Admin: Search users by keyword
    public async Task<UserResultDto> SearchUsersAsync(string keyword, CancellationToken cancellationToken = default)
    {
        var users = await _userRepository.GetAllAsync(cancellationToken);
        var roles = await _roleRepository.GetAllAsync(cancellationToken);
        var roleDict = roles.ToDictionary(r => r.RoleID, r => r.RoleName);

        if (string.IsNullOrWhiteSpace(keyword))
        {
            var allUsers = users.Select(u => MapToDto(u, roleDict)).ToList();
            return new UserResultDto
            {
                Success = true,
                Message = $"Retrieved {allUsers.Count} user(s).",
                Users = allUsers
            };
        }

        var kw = keyword.Trim();
        var searchResults = users
            .Where(u =>
                u.FullName.Contains(kw, StringComparison.OrdinalIgnoreCase) ||
                u.Email.Contains(kw, StringComparison.OrdinalIgnoreCase) ||
                (!string.IsNullOrEmpty(u.Phone) && u.Phone.Contains(kw, StringComparison.OrdinalIgnoreCase)))
            .Select(u => MapToDto(u, roleDict))
            .ToList();

        return new UserResultDto
        {
            Success = true,
            Message = $"Found {searchResults.Count} user(s) matching '{kw}'.",
            Users = searchResults
        };
    }

    // function FilterUsersAsync - Admin: Filter users by criteria
    public async Task<UserResultDto> FilterUsersAsync(UserFilterDto filter, CancellationToken cancellationToken = default)
    {
        var users = await _userRepository.GetAllAsync(cancellationToken);
        var roles = await _roleRepository.GetAllAsync(cancellationToken);
        var roleDict = roles.ToDictionary(r => r.RoleID, r => r.RoleName);

        var query = users.AsEnumerable();

        if (!string.IsNullOrWhiteSpace(filter.Keyword))
        {
            var kw = filter.Keyword.Trim();
            query = query.Where(u =>
                u.FullName.Contains(kw, StringComparison.OrdinalIgnoreCase) ||
                u.Email.Contains(kw, StringComparison.OrdinalIgnoreCase) ||
                (!string.IsNullOrEmpty(u.Phone) && u.Phone.Contains(kw, StringComparison.OrdinalIgnoreCase)));
        }

        if (filter.RoleID.HasValue)
        {
            query = query.Where(u => u.RoleID == filter.RoleID.Value);
        }

        if (!string.IsNullOrWhiteSpace(filter.Status))
        {
            query = query.Where(u => string.Equals(u.Status, filter.Status.Trim(), StringComparison.OrdinalIgnoreCase));
        }

        if (filter.IsEmailVerified.HasValue)
        {
            query = query.Where(u => u.IsEmailVerified == filter.IsEmailVerified.Value);
        }

        var filteredList = query
            .OrderByDescending(u => u.CreatedAt)
            .Select(u => MapToDto(u, roleDict))
            .ToList();

        return new UserResultDto
        {
            Success = true,
            Message = $"Filtered {filteredList.Count} user(s).",
            Users = filteredList
        };
    }

    // function LockAccountAsync - Admin: Lock user account
    public async Task<UserResultDto> LockAccountAsync(int userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdWithRoleAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        user.Status = "Locked";
        user.UpdatedAt = DateTime.UtcNow;

        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return Success("User account has been locked.", MapToDto(user));
    }

    // function UnlockAccountAsync - Admin: Unlock user account
    public async Task<UserResultDto> UnlockAccountAsync(int userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdWithRoleAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        user.Status = "Active";
        user.UpdatedAt = DateTime.UtcNow;

        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return Success("User account has been unlocked and activated.", MapToDto(user));
    }

    // function DeactivateAccountAsync - Admin: Deactivate user account
    public async Task<UserResultDto> DeactivateAccountAsync(int userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdWithRoleAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        user.Status = "Inactive";
        user.UpdatedAt = DateTime.UtcNow;

        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return Success("User account has been deactivated.", MapToDto(user));
    }

    // function DeleteAccountAsync - Admin: Delete user account
    public async Task<UserResultDto> DeleteAccountAsync(int userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        _userRepository.Remove(user);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return new UserResultDto
        {
            Success = true,
            Message = "User account has been deleted permanently."
        };
    }

    // function ChangeRoleAsync - Admin: Change user role
    public async Task<UserResultDto> ChangeRoleAsync(
        int userId,
        ChangeRoleRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var role = await _roleRepository.GetByIdAsync(request.RoleID, cancellationToken);
        if (role is null)
        {
            return Fail("Selected role does not exist.");
        }

        var user = await _userRepository.GetByIdWithRoleAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        user.RoleID = role.RoleID;
        user.Role = role;
        user.UpdatedAt = DateTime.UtcNow;

        _userRepository.Update(user);
        await _userRepository.SaveChangesAsync(cancellationToken);

        return Success($"User role has been changed to '{role.RoleName}'.", MapToDto(user));
    }

    // function GetUserActivitiesAsync - Admin: View user activity summary
    public async Task<UserResultDto> GetUserActivitiesAsync(int userId, CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        var workouts = await _workoutRepository.GetByUserIdAsync(userId, cancellationToken);
        var mealPlans = await _mealPlanRepository.GetByUserIdAsync(userId, cancellationToken);
        var progressLogs = await _progressRepository.GetByUserIdAsync(userId, cancellationToken);
        var waterLogs = await _waterLogRepository.GetByUserIdAsync(userId, cancellationToken);
        var posts = await _postRepository.FindAsync(p => p.UserID == userId, cancellationToken);
        var comments = await _commentRepository.FindAsync(c => c.UserID == userId, cancellationToken);
        var userPoint = await _userPointRepository.FirstOrDefaultAsync(p => p.UserID == userId, cancellationToken);

        var activity = new UserActivityDto
        {
            UserID = user.UserID,
            FullName = user.FullName,
            Email = user.Email,
            TotalPoints = userPoint?.TotalPoints ?? 0,
            WeeklyPoints = userPoint?.WeeklyPoints ?? 0,
            MonthlyPoints = userPoint?.MonthlyPoints ?? 0,
            WorkoutCount = workouts.Count,
            MealPlanCount = mealPlans.Count,
            ProgressTrackingCount = progressLogs.Count,
            WaterLogCount = waterLogs.Count,
            PostCount = posts.Count,
            CommentCount = comments.Count,
            UpdatedAt = user.UpdatedAt ?? user.CreatedAt
        };

        return new UserResultDto
        {
            Success = true,
            Message = "User activities retrieved successfully.",
            UserActivity = activity
        };
    }

    // =========================================================================
    // PRIVATE HELPERS
    // =========================================================================

    private static UserDto MapToDto(User user)
    {
        return new UserDto
        {
            UserID = user.UserID,
            FullName = user.FullName,
            Email = user.Email,
            Phone = user.Phone,
            Avatar = user.Avatar,
            RoleID = user.RoleID,
            RoleName = user.Role?.RoleName ?? "Unknown",
            Status = user.Status,
            IsEmailVerified = user.IsEmailVerified,
            CreatedAt = user.CreatedAt,
            UpdatedAt = user.UpdatedAt
        };
    }

    private static UserDto MapToDto(User user, IReadOnlyDictionary<int, string> roleDict)
    {
        return new UserDto
        {
            UserID = user.UserID,
            FullName = user.FullName,
            Email = user.Email,
            Phone = user.Phone,
            Avatar = user.Avatar,
            RoleID = user.RoleID,
            RoleName = user.Role?.RoleName ?? (roleDict.TryGetValue(user.RoleID, out var name) ? name : "Unknown"),
            Status = user.Status,
            IsEmailVerified = user.IsEmailVerified,
            CreatedAt = user.CreatedAt,
            UpdatedAt = user.UpdatedAt
        };
    }

    private static UserResultDto Fail(string message)
    {
        return new UserResultDto
        {
            Success = false,
            Message = message
        };
    }

    private static UserResultDto Success(string message, UserDto? data = null)
    {
        return new UserResultDto
        {
            Success = true,
            Message = message,
            Data = data
        };
    }
}
