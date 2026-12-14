using Poo_HMS.Application.Admin.DTOs;
using Poo_HMS.Application.Admin.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.Admin.Services;

public class AdminMealPlanService : IAdminMealPlanService
{
    private readonly IMealPlanRepository _mealPlanRepository;
    private readonly IUserRepository _userRepository;
    private readonly IRepository<MealPlanDetail> _mealPlanDetailRepository;
    private readonly IFoodRepository _foodRepository;
    private readonly IRepository<Notification> _notificationRepository;

    public AdminMealPlanService(
        IMealPlanRepository mealPlanRepository,
        IUserRepository userRepository,
        IRepository<MealPlanDetail> mealPlanDetailRepository,
        IFoodRepository foodRepository,
        IRepository<Notification> notificationRepository)
    {
        _mealPlanRepository = mealPlanRepository;
        _userRepository = userRepository;
        _mealPlanDetailRepository = mealPlanDetailRepository;
        _foodRepository = foodRepository;
        _notificationRepository = notificationRepository;
    }

    public async Task<AdminMealPlanResultDto> RemoveDuplicatePendingMealPlansAsync(CancellationToken cancellationToken = default)
    {
        await using var transaction = await _mealPlanRepository.BeginSerializableTransactionAsync(cancellationToken);
        var pendingPlans = await _mealPlanRepository.GetPendingForCleanupAsync(cancellationToken);
        var duplicates = pendingPlans
            .GroupBy(mp => new { mp.UserID, mp.PlanDate })
            .SelectMany(group => group
                .OrderByDescending(mp => mp.UpdatedAt ?? mp.CreatedAt)
                .ThenByDescending(mp => mp.MealPlanID)
                .Skip(1))
            .ToList();

        if (duplicates.Count > 0)
        {
            _mealPlanRepository.RemoveRange(duplicates);
            await _mealPlanRepository.SaveChangesAsync(cancellationToken);
        }

        await transaction.CommitAsync(cancellationToken);
        return new AdminMealPlanResultDto
        {
            Success = true,
            Message = $"Đã xóa {duplicates.Count} thực đơn chờ duyệt trùng."
        };
    }

    public async Task<AdminMealPlanResultDto> GetAllMealPlansAsync(string? keyword = null, string? status = null, CancellationToken cancellationToken = default)
    {
        var mealPlans = await _mealPlanRepository.GetAllAsync(cancellationToken);
        var users = await _userRepository.GetAllAsync(cancellationToken);
        var userDict = users.ToDictionary(u => u.UserID, u => u);
        var allDetails = await _mealPlanDetailRepository.GetAllAsync(cancellationToken);
        var detailCountDict = allDetails
            .GroupBy(d => d.MealPlanID)
            .ToDictionary(g => g.Key, g => g.Count());

        var query = mealPlans.AsEnumerable();

        if (!string.IsNullOrWhiteSpace(status) && !string.Equals(status, "All", StringComparison.OrdinalIgnoreCase))
        {
            query = query.Where(mp => string.Equals(mp.Status, status, StringComparison.OrdinalIgnoreCase));
        }

        if (!string.IsNullOrWhiteSpace(keyword))
        {
            var kw = keyword.Trim();
            query = query.Where(mp =>
                (mp.Notes != null && mp.Notes.Contains(kw, StringComparison.OrdinalIgnoreCase)) ||
                (userDict.TryGetValue(mp.UserID, out var u) &&
                    (u.FullName.Contains(kw, StringComparison.OrdinalIgnoreCase) ||
                     u.Email.Contains(kw, StringComparison.OrdinalIgnoreCase))));
        }

        var list = query
            .OrderByDescending(mp => mp.PlanDate)
            .ThenByDescending(mp => mp.CreatedAt)
            .Select(mp => new AdminMealPlanItemDto
            {
                MealPlanID = mp.MealPlanID,
                UserID = mp.UserID,
                UserName = userDict.TryGetValue(mp.UserID, out var u) ? u.FullName : "Người dùng #" + mp.UserID,
                UserEmail = userDict.TryGetValue(mp.UserID, out var u2) ? u2.Email : null,
                UserAvatar = userDict.TryGetValue(mp.UserID, out var avatarUser)
                    ? GetAvatarDataUrl(avatarUser)
                    : null,
                PlanDate = mp.PlanDate,
                TotalCalories = mp.TotalCalories,
                TotalProtein = mp.TotalProtein,
                TotalCarb = mp.TotalCarb,
                TotalFat = mp.TotalFat,
                MealPlanScore = mp.MealPlanScore,
                Notes = mp.Notes,
                Status = mp.Status,
                RejectionReason = mp.RejectionReason,
                CreatedAt = mp.CreatedAt,
                TotalItems = detailCountDict.TryGetValue(mp.MealPlanID, out var count) ? count : 0
            })
            .ToList();

        return new AdminMealPlanResultDto
        {
            Success = true,
            Message = $"Retrieved {list.Count} meal plan(s).",
            Items = list
        };
    }

    public async Task<AdminMealPlanResultDto> GetMealPlanDetailAsync(int mealPlanId, CancellationToken cancellationToken = default)
    {
        var mp = await _mealPlanRepository.GetWithDetailsAsync(mealPlanId, cancellationToken);
        if (mp is null)
        {
            return new AdminMealPlanResultDto
            {
                Success = false,
                Message = "Meal plan was not found."
            };
        }

        var user = await _userRepository.GetByIdAsync(mp.UserID, cancellationToken);
        var details = mp.MealPlanDetails?.Select(d => new AdminMealPlanDetailItemDto
        {
            MealPlanDetailID = d.MealPlanDetailID,
            MealPlanID = d.MealPlanID,
            FoodID = d.FoodID,
            FoodName = d.Food?.FoodName,
            FoodImage = d.Food?.Image,
            MealType = d.MealType,
            Quantity = d.Quantity,
            Calories = d.Food?.Calories,
            Protein = d.Food?.Protein,
            Carb = d.Food?.Carb,
            Fat = d.Food?.Fat
        }).ToList();

        var dto = new AdminMealPlanItemDto
        {
            MealPlanID = mp.MealPlanID,
            UserID = mp.UserID,
            UserName = user?.FullName ?? "Người dùng #" + mp.UserID,
            UserEmail = user?.Email,
            UserAvatar = user is null ? null : GetAvatarDataUrl(user),
            PlanDate = mp.PlanDate,
            TotalCalories = mp.TotalCalories,
            TotalProtein = mp.TotalProtein,
            TotalCarb = mp.TotalCarb,
            TotalFat = mp.TotalFat,
            MealPlanScore = mp.MealPlanScore,
            Notes = mp.Notes,
            Status = mp.Status,
            RejectionReason = mp.RejectionReason,
            CreatedAt = mp.CreatedAt,
            TotalItems = details?.Count ?? 0,
            Details = details
        };

        return new AdminMealPlanResultDto
        {
            Success = true,
            Message = "Meal plan retrieved successfully.",
            Data = dto
        };
    }

    public async Task<AdminMealPlanResultDto> ApproveMealPlanAsync(int mealPlanId, CancellationToken cancellationToken = default)
    {
        var mealPlan = await _mealPlanRepository.GetByIdAsync(mealPlanId, cancellationToken);
        if (mealPlan is null)
            return Fail("Meal plan was not found.");
        if (!string.Equals(mealPlan.Status, "Pending", StringComparison.OrdinalIgnoreCase))
            return Fail("Only a pending meal plan can be approved.");

        mealPlan.Status = "Active";
        mealPlan.RejectionReason = null;
        _mealPlanRepository.Update(mealPlan);
        await _notificationRepository.AddAsync(new Notification
        {
            UserID = mealPlan.UserID,
            Title = "Thực đơn đã được duyệt",
            Message = $"Thực đơn ngày {mealPlan.PlanDate:dd/MM/yyyy} đã được duyệt và hiện đang được sử dụng.",
            Type = "MealPlanApproved",
            IsRead = false
        }, cancellationToken);
        await _mealPlanRepository.SaveChangesAsync(cancellationToken);

        return new AdminMealPlanResultDto { Success = true, Message = "Meal plan approved." };
    }

    public async Task<AdminMealPlanResultDto> RejectMealPlanAsync(
        int mealPlanId,
        string reason,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(reason))
            return Fail("A rejection reason is required.");
        if (reason.Trim().Length > 1000)
            return Fail("The rejection reason cannot exceed 1000 characters.");

        var mealPlan = await _mealPlanRepository.GetByIdAsync(mealPlanId, cancellationToken);
        if (mealPlan is null)
            return Fail("Meal plan was not found.");
        if (!string.Equals(mealPlan.Status, "Pending", StringComparison.OrdinalIgnoreCase))
            return Fail("Only a pending meal plan can be rejected.");

        mealPlan.Status = "Rejected";
        mealPlan.RejectionReason = reason.Trim();
        _mealPlanRepository.Update(mealPlan);
        await _notificationRepository.AddAsync(new Notification
        {
            UserID = mealPlan.UserID,
            Title = "Thực đơn cần được điều chỉnh",
            Message = $"Thực đơn ngày {mealPlan.PlanDate:dd/MM/yyyy} chưa được duyệt. Lý do: {mealPlan.RejectionReason}",
            Type = "MealPlanRejected",
            IsRead = false
        }, cancellationToken);
        await _mealPlanRepository.SaveChangesAsync(cancellationToken);

        return new AdminMealPlanResultDto { Success = true, Message = "Meal plan rejected." };
    }

    public async Task<AdminMealPlanResultDto> DeleteMealPlanAsync(int mealPlanId, CancellationToken cancellationToken = default)
    {
        var mp = await _mealPlanRepository.GetWithDetailsAsync(mealPlanId, cancellationToken);
        if (mp is null)
        {
            return new AdminMealPlanResultDto
            {
                Success = false,
                Message = "Meal plan was not found."
            };
        }

        if (mp.MealPlanDetails != null && mp.MealPlanDetails.Count > 0)
        {
            _mealPlanDetailRepository.RemoveRange(mp.MealPlanDetails);
        }

        _mealPlanRepository.Remove(mp);
        await _mealPlanRepository.SaveChangesAsync(cancellationToken);

        return new AdminMealPlanResultDto
        {
            Success = true,
            Message = "Meal plan deleted successfully."
        };
    }

    private static AdminMealPlanResultDto Fail(string message) =>
        new() { Success = false, Message = message };

    private static string? GetAvatarDataUrl(User user) =>
        user.AvatarData is { Length: > 0 } && !string.IsNullOrWhiteSpace(user.AvatarContentType)
            ? $"data:{user.AvatarContentType};base64,{Convert.ToBase64String(user.AvatarData)}"
            : user.Avatar;
}
