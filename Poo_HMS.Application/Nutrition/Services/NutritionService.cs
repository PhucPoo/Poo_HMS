using Poo_HMS.Application.Nutrition.DTOs;
using Poo_HMS.Application.Nutrition.Interfaces;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.Nutrition.Services;

public class NutritionService : INutritionService
{
    private readonly IFoodRepository _foodRepository;
    private readonly IHealthProfileRepository _healthProfileRepository;

    public NutritionService(IFoodRepository foodRepository, IHealthProfileRepository healthProfileRepository)
    {
        _foodRepository = foodRepository;
        _healthProfileRepository = healthProfileRepository;
    }

    public async Task<NutritionResultDto> GetFoodNutritionAsync(int foodId, CancellationToken cancellationToken = default)
    {
        var f = await _foodRepository.GetByIdAsync(foodId, cancellationToken);
        if (f == null) return Fail("Food not found.");

        var dto = new FoodNutritionDto
        {
            FoodID = f.FoodID,
            FoodName = f.FoodName,
            Calories = f.Calories,
            Protein = f.Protein,
            Carb = f.Carb,
            Fat = f.Fat
        };

        return new NutritionResultDto { Success = true, Message = "Food nutrition retrieved.", Food = dto };
    }

    public async Task<NutritionResultDto> CalculateDailyNeedsAsync(int userId, CancellationToken cancellationToken = default)
    {
        var hp = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        if (hp == null) return Fail("Health profile not found.");

        var calories = hp.TDEE ?? CalculateBmr(hp.Weight, hp.Height, hp.Age, hp.Gender) * ActivityMultiplier(hp.ActivityLevel);
        var protein = Math.Round(1.6m * hp.Weight, 1);
        var fatCalories = Math.Round(calories * 0.25m, 0);
        var fat = Math.Round(fatCalories / 9m, 1);
        var remainingCalories = calories - (protein * 4m) - (fat * 9m);
        var carbs = remainingCalories > 0 ? Math.Round(remainingCalories / 4m, 1) : 0m;

        var needs = new DailyNeedsDto { Calories = Math.Round(calories, 0), ProteinGrams = protein, CarbGrams = carbs, FatGrams = fat };

        return new NutritionResultDto { Success = true, Message = "Daily needs calculated.", DailyNeeds = needs };
    }

    public async Task<NutritionResultDto> GetDailySummaryAsync(int userId, IEnumerable<ConsumptionItemDto> consumedItems, CancellationToken cancellationToken = default)
    {
        var needsResult = await CalculateDailyNeedsAsync(userId, cancellationToken);
        if (!needsResult.Success) return needsResult;

        var consumed = await CalculateConsumedTotalsAsync(consumedItems, cancellationToken);

        var remaining = new DailyNeedsDto
        {
            Calories = Math.Max(0m, (needsResult.DailyNeeds?.Calories ?? 0m) - consumed.Calories),
            ProteinGrams = Math.Max(0m, (needsResult.DailyNeeds?.ProteinGrams ?? 0m) - consumed.Protein),
            CarbGrams = Math.Max(0m, (needsResult.DailyNeeds?.CarbGrams ?? 0m) - consumed.Carb),
            FatGrams = Math.Max(0m, (needsResult.DailyNeeds?.FatGrams ?? 0m) - consumed.Fat)
        };

        var consumedDto = new FoodNutritionDto { FoodID = 0, FoodName = "Consumed total", Calories = consumed.Calories, Protein = consumed.Protein, Carb = consumed.Carb, Fat = consumed.Fat };

        return new NutritionResultDto { Success = true, Message = "Daily summary.", DailyNeeds = needsResult.DailyNeeds, ConsumedTotals = consumedDto, Remaining = remaining };
    }

    public async Task<NutritionResultDto> CalculateMealNutritionAsync(IEnumerable<ConsumptionItemDto> items, CancellationToken cancellationToken = default)
    {
        var consumed = await CalculateConsumedTotalsAsync(items, cancellationToken);
        var dto = new FoodNutritionDto { FoodID = 0, FoodName = "Meal totals", Calories = consumed.Calories, Protein = consumed.Protein, Carb = consumed.Carb, Fat = consumed.Fat };
        return new NutritionResultDto { Success = true, Message = "Meal nutrition calculated.", Food = dto };
    }

    private async Task<(decimal Calories, decimal Protein, decimal Carb, decimal Fat)> CalculateConsumedTotalsAsync(IEnumerable<ConsumptionItemDto> items, CancellationToken cancellationToken)
    {
        decimal cal = 0m, p = 0m, c = 0m, f = 0m;
        var ids = items.Select(i => i.FoodID).Distinct().ToList();
        var foods = new Dictionary<int, dynamic?>();
        foreach (var id in ids)
        {
            var food = await _foodRepository.GetByIdAsync(id, cancellationToken);
            foods[id] = food;
        }

        foreach (var it in items)
        {
            if (!foods.TryGetValue(it.FoodID, out var food) || food == null) continue;
            var qty = it.Quantity <= 0 ? 1m : it.Quantity;
            cal += (food.Calories ?? 0m) * qty;
            p += (food.Protein ?? 0m) * qty;
            c += (food.Carb ?? 0m) * qty;
            f += (food.Fat ?? 0m) * qty;
        }

        return (Math.Round(cal, 1), Math.Round(p, 1), Math.Round(c, 1), Math.Round(f, 1));
    }

    private static NutritionResultDto Fail(string message) => new() { Success = false, Message = message };

    private static decimal CalculateBmr(decimal weightKg, decimal heightCm, int age, string gender)
    {
        var baseValue = 10m * weightKg + 6.25m * heightCm - 5m * age;
        if (gender.Equals("male", StringComparison.OrdinalIgnoreCase) || gender.Equals("m", StringComparison.OrdinalIgnoreCase))
            return Math.Round(baseValue + 5m, 2);
        return Math.Round(baseValue - 161m, 2);
    }

    private static decimal ActivityMultiplier(string activityLevel)
    {
        return activityLevel?.ToLower() switch
        {
            "sedentary" => 1.2m,
            "light" or "lightly active" => 1.375m,
            "moderate" or "moderately active" => 1.55m,
            "active" or "very active" => 1.725m,
            "extra" or "extra active" => 1.9m,
            _ => 1.2m
        };
    }
}
