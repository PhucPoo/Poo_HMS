using Poo_HMS.Application.MealPlans.DTOs;
using Poo_HMS.Application.MealPlans.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.MealPlans.Services;

public class MealPlanService : IMealPlanService
{
    private readonly IMealPlanRepository _mealPlanRepository;
    private readonly IRepository<MealPlanDetail> _detailRepository;
    private readonly IFoodRepository _foodRepository;
    private readonly IHealthProfileRepository _healthProfileRepository;

    public MealPlanService(
        IMealPlanRepository mealPlanRepository,
        IRepository<MealPlanDetail> detailRepository,
        IFoodRepository foodRepository,
        IHealthProfileRepository healthProfileRepository)
    {
        _mealPlanRepository = mealPlanRepository;
        _detailRepository = detailRepository;
        _foodRepository = foodRepository;
        _healthProfileRepository = healthProfileRepository;
    }

    public async Task<MealPlanResultDto> GetRecommendedPlansAsync(int userId, CancellationToken cancellationToken = default)
    {
        var hp = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        var foods = await _foodRepository.GetActiveAsync(cancellationToken);

        if (foods == null || foods.Count == 0)
            return Fail("No foods available to build recommendations.");

        decimal target = hp?.TDEE ?? foods.Average(f => f.Calories);
        var perMeal = target / 3m;

        var suggestions = new List<MealPlanDto>();

        // create 3 simple plans (breakfast/lunch/dinner) by picking foods closest to perMeal
        var ordered = foods.OrderBy(f => Math.Abs(f.Calories - perMeal)).Take(9).ToList();
        for (int i = 0; i < 3; i++)
        {
            var group = ordered.Skip(i * 3).Take(3).ToList();
            var details = new List<MealPlanDetailDto>();
            foreach (var f in group)
            {
                details.Add(new MealPlanDetailDto
                {
                    FoodID = f.FoodID,
                    FoodName = f.FoodName,
                    MealType = i == 0 ? "Breakfast" : i == 1 ? "Lunch" : "Dinner",
                    Quantity = 1,
                    Calories = f.Calories,
                    Protein = f.Protein,
                    Carb = f.Carb,
                    Fat = f.Fat
                });
            }

            suggestions.Add(new MealPlanDto
            {
                MealPlanID = 0,
                UserID = userId,
                PlanDate = DateOnly.FromDateTime(DateTime.UtcNow),
                Details = details,
                TotalCalories = details.Sum(d => d.Calories ?? 0m),
                TotalProtein = details.Sum(d => d.Protein ?? 0m),
                TotalCarb = details.Sum(d => d.Carb ?? 0m),
                TotalFat = details.Sum(d => d.Fat ?? 0m),
                Notes = "Auto generated suggestion"
            });
        }

        return new MealPlanResultDto { Success = true, Message = "Recommended plans generated.", Items = suggestions };
    }

    public async Task<MealPlanResultDto> GetMealPlanByDateAsync(int userId, DateOnly date, CancellationToken cancellationToken = default)
    {
        var mp = await _mealPlanRepository.GetByUserAndDateAsync(userId, date, cancellationToken);
        if (mp == null) return Fail("Meal plan not found for date.");
        var dto = MapToDto(mp);
        return Success("Meal plan retrieved.", dto);
    }

    public async Task<MealPlanResultDto> GetMealPlanDetailAsync(int mealPlanId, CancellationToken cancellationToken = default)
    {
        var mp = await _mealPlanRepository.GetWithDetailsAsync(mealPlanId, cancellationToken);
        if (mp == null) return Fail("Meal plan not found.");
        return Success("Meal plan details.", MapToDto(mp));
    }

    public async Task<MealPlanResultDto> CreateMealPlanAsync(int userId, CreateMealPlanRequestDto request, CancellationToken cancellationToken = default)
    {
        var planDate = request.PlanDate ?? DateOnly.FromDateTime(DateTime.UtcNow);
        var existing = await _mealPlanRepository.GetByUserAndDateAsync(userId, planDate, cancellationToken);
        if (existing != null) return Fail("Meal plan already exists for this date.");

        var mp = new MealPlan
        {
            UserID = userId,
            PlanDate = planDate,
            Notes = request.Notes
        };

        await _mealPlanRepository.AddAsync(mp, cancellationToken);

        if (request.Items != null && request.Items.Count > 0)
        {
            foreach (var item in request.Items)
            {
                var food = await _foodRepository.GetByIdAsync(item.FoodID, cancellationToken);
                var detail = new MealPlanDetail
                {
                    MealPlan = mp,
                    FoodID = item.FoodID,
                    MealType = item.MealType,
                    Quantity = item.Quantity,
                    Calories = food?.Calories,
                    Protein = food?.Protein,
                    Carb = food?.Carb,
                    Fat = food?.Fat
                };
                await _detailRepository.AddAsync(detail, cancellationToken);
            }
        }

        await _mealPlanRepository.SaveChangesAsync(cancellationToken);
        await RecalculateTotalsAsync(mp, cancellationToken);

        return Success("Meal plan created.", MapToDto(mp));
    }

    public async Task<MealPlanResultDto> UpdateMealPlanAsync(int mealPlanId, UpdateMealPlanRequestDto request, CancellationToken cancellationToken = default)
    {
        var mp = await _mealPlanRepository.GetByIdAsync(mealPlanId, cancellationToken);
        if (mp == null) return Fail("Meal plan not found.");
        if (request.Notes != null) mp.Notes = request.Notes;
        _mealPlanRepository.Update(mp);
        await _mealPlanRepository.SaveChangesAsync(cancellationToken);
        return Success("Meal plan updated.", MapToDto(mp));
    }

    public async Task<MealPlanResultDto> DeleteMealPlanAsync(int mealPlanId, CancellationToken cancellationToken = default)
    {
        var mp = await _mealPlanRepository.GetWithDetailsAsync(mealPlanId, cancellationToken);
        if (mp == null) return Fail("Meal plan not found.");
        if (mp.MealPlanDetails != null && mp.MealPlanDetails.Any())
        {
            _detailRepository.RemoveRange(mp.MealPlanDetails);
        }
        _mealPlanRepository.Remove(mp);
        await _mealPlanRepository.SaveChangesAsync(cancellationToken);
        return new MealPlanResultDto { Success = true, Message = "Meal plan deleted." };
    }

    public async Task<MealPlanResultDto> AddFoodToPlanAsync(int mealPlanId, AddMealPlanItemRequestDto request, CancellationToken cancellationToken = default)
    {
        var mp = await _mealPlanRepository.GetByIdAsync(mealPlanId, cancellationToken);
        if (mp == null) return Fail("Meal plan not found.");
        var food = await _foodRepository.GetByIdAsync(request.FoodID, cancellationToken);
        if (food == null) return Fail("Food not found.");

        var detail = new MealPlanDetail
        {
            MealPlanID = mealPlanId,
            FoodID = request.FoodID,
            MealType = request.MealType,
            Quantity = request.Quantity,
            Calories = food.Calories,
            Protein = food.Protein,
            Carb = food.Carb,
            Fat = food.Fat
        };

        await _detailRepository.AddAsync(detail, cancellationToken);
        await _mealPlanRepository.SaveChangesAsync(cancellationToken);
        await RecalculateTotalsAsync(mp, cancellationToken);

        return Success("Food added to plan.", MapToDto(mp));
    }

    public async Task<MealPlanResultDto> RemoveFoodFromPlanAsync(int mealPlanDetailId, CancellationToken cancellationToken = default)
    {
        var detail = await _detailRepository.GetByIdAsync(mealPlanDetailId, cancellationToken);
        if (detail == null) return Fail("Meal plan item not found.");
        var mp = await _mealPlanRepository.GetByIdAsync(detail.MealPlanID, cancellationToken);
        _detailRepository.Remove(detail);
        await _mealPlanRepository.SaveChangesAsync(cancellationToken);
        if (mp != null) await RecalculateTotalsAsync(mp, cancellationToken);
        return new MealPlanResultDto { Success = true, Message = "Item removed." };
    }

    public async Task<MealPlanResultDto> UpdateFoodInPlanAsync(int mealPlanDetailId, UpdateMealPlanItemRequestDto request, CancellationToken cancellationToken = default)
    {
        var detail = await _detailRepository.GetByIdAsync(mealPlanDetailId, cancellationToken);
        if (detail == null) return Fail("Meal plan item not found.");
        if (request.Quantity.HasValue) detail.Quantity = request.Quantity.Value;
        _detailRepository.Update(detail);
        await _mealPlanRepository.SaveChangesAsync(cancellationToken);
        var mp = await _mealPlanRepository.GetByIdAsync(detail.MealPlanID, cancellationToken);
        if (mp != null) await RecalculateTotalsAsync(mp, cancellationToken);
        return Success("Item updated.", mp != null ? MapToDto(mp) : null);
    }

    public async Task<MealPlanResultDto> GetPlansByWeekAsync(int userId, DateOnly weekStart, CancellationToken cancellationToken = default)
    {
        var weekEnd = weekStart.AddDays(6);
        var items = await _mealPlanRepository.GetByUserAndDateRangeAsync(userId, weekStart, weekEnd, cancellationToken);
        var list = items.Select(MapToDto).ToList();
        return new MealPlanResultDto { Success = true, Message = $"Retrieved {list.Count} plan(s).", Items = list };
    }

    public async Task<MealPlanResultDto> SearchAsync(string keyword, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(keyword)) return await GetPlansByWeekAsync(0, DateOnly.FromDateTime(DateTime.UtcNow), cancellationToken);
        var found = await _mealPlanRepository.FindAsync(p => p.Notes != null && p.Notes.Contains(keyword), cancellationToken);
        var list = found.Select(MapToDto).ToList();
        return new MealPlanResultDto { Success = true, Message = $"Found {list.Count} result(s).", Items = list };
    }

    private MealPlanDto MapToDto(MealPlan mp)
    {
        return new MealPlanDto
        {
            MealPlanID = mp.MealPlanID,
            UserID = mp.UserID,
            PlanDate = mp.PlanDate,
            TotalCalories = mp.TotalCalories,
            TotalProtein = mp.TotalProtein,
            TotalCarb = mp.TotalCarb,
            TotalFat = mp.TotalFat,
            Notes = mp.Notes,
            Details = mp.MealPlanDetails?.Select(d => new MealPlanDetailDto
            {
                MealPlanDetailID = d.MealPlanDetailID,
                MealPlanID = d.MealPlanID,
                FoodID = d.FoodID,
                MealType = d.MealType,
                Quantity = d.Quantity,
                Calories = d.Calories,
                Protein = d.Protein,
                Carb = d.Carb,
                Fat = d.Fat,
                FoodName = d.Food?.FoodName
            }).ToList()
        };
    }

    private static MealPlanResultDto Fail(string message) => new() { Success = false, Message = message };

    private static MealPlanResultDto Success(string message, MealPlanDto? data = null) => new() { Success = true, Message = message, Data = data };

    private async Task RecalculateTotalsAsync(MealPlan mp, CancellationToken cancellationToken)
    {
        var withDetails = await _mealPlanRepository.GetWithDetailsAsync(mp.MealPlanID, cancellationToken);
        if (withDetails == null) return;
        mp.TotalCalories = withDetails.MealPlanDetails?.Sum(d => (d.Calories ?? 0m) * d.Quantity) ?? 0m;
        mp.TotalProtein = withDetails.MealPlanDetails?.Sum(d => (d.Protein ?? 0m) * d.Quantity) ?? 0m;
        mp.TotalCarb = withDetails.MealPlanDetails?.Sum(d => (d.Carb ?? 0m) * d.Quantity) ?? 0m;
        mp.TotalFat = withDetails.MealPlanDetails?.Sum(d => (d.Fat ?? 0m) * d.Quantity) ?? 0m;
        _mealPlanRepository.Update(mp);
        await _mealPlanRepository.SaveChangesAsync(cancellationToken);
    }
}
