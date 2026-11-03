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

    public AdminMealPlanService(
        IMealPlanRepository mealPlanRepository,
        IUserRepository userRepository,
        IRepository<MealPlanDetail> mealPlanDetailRepository,
        IFoodRepository foodRepository)
    {
        _mealPlanRepository = mealPlanRepository;
        _userRepository = userRepository;
        _mealPlanDetailRepository = mealPlanDetailRepository;
        _foodRepository = foodRepository;
    }

    public async Task<AdminMealPlanResultDto> GetAllMealPlansAsync(string? keyword = null, CancellationToken cancellationToken = default)
    {
        var mealPlans = await _mealPlanRepository.GetAllAsync(cancellationToken);
        var users = await _userRepository.GetAllAsync(cancellationToken);
        var userDict = users.ToDictionary(u => u.UserID, u => u);
        var allDetails = await _mealPlanDetailRepository.GetAllAsync(cancellationToken);
        var detailCountDict = allDetails
            .GroupBy(d => d.MealPlanID)
            .ToDictionary(g => g.Key, g => g.Count());

        var query = mealPlans.AsEnumerable();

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
                PlanDate = mp.PlanDate,
                TotalCalories = mp.TotalCalories,
                TotalProtein = mp.TotalProtein,
                TotalCarb = mp.TotalCarb,
                TotalFat = mp.TotalFat,
                Notes = mp.Notes,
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
            PlanDate = mp.PlanDate,
            TotalCalories = mp.TotalCalories,
            TotalProtein = mp.TotalProtein,
            TotalCarb = mp.TotalCarb,
            TotalFat = mp.TotalFat,
            Notes = mp.Notes,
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
}
