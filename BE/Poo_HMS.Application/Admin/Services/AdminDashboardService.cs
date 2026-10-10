using Poo_HMS.Application.Admin.DTOs;
using Poo_HMS.Application.Admin.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.Admin.Services;

public class AdminDashboardService : IAdminDashboardService
{
    private readonly IUserRepository _userRepository;
    private readonly IFoodRepository _foodRepository;
    private readonly IMealPlanRepository _mealPlanRepository;
    private readonly IRepository<MealPlanDetail> _mealPlanDetailRepository;
    private readonly IRepository<FoodCategory> _categoryRepository;

    public AdminDashboardService(
        IUserRepository userRepository,
        IFoodRepository foodRepository,
        IMealPlanRepository mealPlanRepository,
        IRepository<MealPlanDetail> mealPlanDetailRepository,
        IRepository<FoodCategory> categoryRepository)
    {
        _userRepository = userRepository;
        _foodRepository = foodRepository;
        _mealPlanRepository = mealPlanRepository;
        _mealPlanDetailRepository = mealPlanDetailRepository;
        _categoryRepository = categoryRepository;
    }

    public async Task<AdminDashboardResultDto> GetMetricsAsync(CancellationToken cancellationToken = default)
    {
        var users = await _userRepository.GetAllAsync(cancellationToken);
        var foods = await _foodRepository.GetAllAsync(cancellationToken);
        var mealPlans = await _mealPlanRepository.GetAllAsync(cancellationToken);

        var startOfMonth = new DateTime(DateTime.UtcNow.Year, DateTime.UtcNow.Month, 1, 0, 0, 0, DateTimeKind.Utc);
        var newUsersThisMonth = users.Count(u => u.CreatedAt >= startOfMonth);
        var newFoodsThisMonth = foods.Count(f => f.CreatedAt >= startOfMonth);
        var newMealPlansThisMonth = mealPlans.Count(mp => mp.CreatedAt >= startOfMonth);

        var activeUsers = users.Count(u => string.Equals(u.Status, "Active", StringComparison.OrdinalIgnoreCase));
        var retentionRate = users.Count > 0
            ? Math.Round((decimal)activeUsers / users.Count * 100m, 1)
            : 0m;

        var metrics = new DashboardMetricsDto
        {
            TotalUsers = users.Count,
            TotalFoods = foods.Count,
            TotalMealPlans = mealPlans.Count,
            ActiveUsers = activeUsers,
            RetentionRate = retentionRate,
            NewUsersThisMonth = newUsersThisMonth,
            NewFoodsThisMonth = newFoodsThisMonth,
            NewMealPlansThisMonth = newMealPlansThisMonth
        };

        return new AdminDashboardResultDto
        {
            Success = true,
            Message = "Dashboard metrics retrieved successfully.",
            Metrics = metrics
        };
    }

    public async Task<AdminDashboardResultDto> GetTopUsedFoodsAsync(int count = 3, CancellationToken cancellationToken = default)
    {
        var details = await _mealPlanDetailRepository.GetAllAsync(cancellationToken);
        
        var topGrouped = details
            .GroupBy(d => d.FoodID)
            .Select(g => new { FoodID = g.Key, UsageCount = g.Count() })
            .OrderByDescending(x => x.UsageCount)
            .ThenBy(x => x.FoodID)
            .Take(count)
            .ToList();

        if (topGrouped.Count == 0)
        {
            return new AdminDashboardResultDto
            {
                Success = true,
                Message = "No food usage data recorded yet.",
                TopFoods = new List<TopUsedFoodDto>()
            };
        }

        var foodIds = topGrouped.Select(x => x.FoodID).ToList();
        var foods = await _foodRepository.FindAsync(f => foodIds.Contains(f.FoodID), cancellationToken);
        var categories = await _categoryRepository.GetAllAsync(cancellationToken);
        var catDict = categories.ToDictionary(c => c.CategoryID, c => c.CategoryName);
        var foodDict = foods.ToDictionary(f => f.FoodID, f => f);

        var result = new List<TopUsedFoodDto>();
        int rank = 1;
        foreach (var item in topGrouped)
        {
            if (foodDict.TryGetValue(item.FoodID, out var food))
            {
                result.Add(new TopUsedFoodDto
                {
                    Rank = rank++,
                    FoodID = food.FoodID,
                    FoodName = food.FoodName,
                    Image = food.Image,
                    CategoryName = catDict.TryGetValue(food.CategoryID, out var cName) ? cName : null,
                    Calories = food.Calories,
                    Protein = food.Protein,
                    Carb = food.Carb,
                    Fat = food.Fat,
                    UsageCount = item.UsageCount
                });
            }
        }

        return new AdminDashboardResultDto
        {
            Success = true,
            Message = $"Retrieved top {result.Count} most used food(s).",
            TopFoods = result
        };
    }
}
