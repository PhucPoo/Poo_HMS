using Poo_HMS.Application.Nutrition.DTOs;
using Poo_HMS.Application.Nutrition.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;
using System.Globalization;
using System.Text;

namespace Poo_HMS.Application.Nutrition.Services;

public class NutritionService : INutritionService
{
    private readonly IFoodRepository _foodRepository;
    private readonly IHealthProfileRepository _healthProfileRepository;
    private readonly IGoalRepository _goalRepository;

    public NutritionService(
        IFoodRepository foodRepository,
        IHealthProfileRepository healthProfileRepository,
        IGoalRepository goalRepository)
    {
        _foodRepository = foodRepository;
        _healthProfileRepository = healthProfileRepository;
        _goalRepository = goalRepository;
    }

    public async Task<NutritionResultDto> GetFoodNutritionAsync(int foodId, CancellationToken cancellationToken = default)
    {
        var f = await _foodRepository.GetByIdAsync(foodId, cancellationToken);
        if (f == null || !f.IsActive) return Fail("Food not found.");

        var dto = new FoodNutritionDto
        {
            FoodID = f.FoodID,
            FoodName = f.FoodName,
            Calories = f.Calories,
            Protein = f.Protein,
            Carb = f.Carb,
            Fat = f.Fat,
            Fiber = f.Fiber,
            VitaminA = f.VitaminA,
            VitaminC = f.VitaminC,
            VitaminD = f.VitaminD,
            Calcium = f.Calcium,
            Iron = f.Iron,
            Zinc = f.Zinc,
            Magnesium = f.Magnesium
        };

        return new NutritionResultDto { Success = true, Message = "Food nutrition retrieved.", Food = dto };
    }

    public async Task<NutritionResultDto> CalculateDailyNeedsAsync(int userId, CancellationToken cancellationToken = default)
    {
        var hp = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        if (hp == null) return Fail("Health profile not found.");

        var calculatedBmr = CalculateBmr(hp.Weight, hp.Height, hp.Age, hp.Gender);
        var maintenanceCalories = hp.TDEE ?? calculatedBmr * ActivityMultiplier(hp.ActivityLevel);
        var activeGoal = await _goalRepository.GetActiveUserGoalByUserIdAsync(userId, cancellationToken);
        var calories = CalculateTargetCalories(maintenanceCalories, hp.BMR ?? calculatedBmr, activeGoal);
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

        return new NutritionResultDto
        {
            Success = true,
            Message = "Daily summary.",
            DailyNeeds = needsResult.DailyNeeds,
            ConsumedTotals = consumed,
            Remaining = remaining
        };
    }

    public async Task<NutritionResultDto> CalculateMealNutritionAsync(IEnumerable<ConsumptionItemDto> items, CancellationToken cancellationToken = default)
    {
        var consumed = await CalculateConsumedTotalsAsync(items, cancellationToken);
        consumed.FoodName = "Meal totals";
        return new NutritionResultDto { Success = true, Message = "Meal nutrition calculated.", Food = consumed };
    }

    private async Task<FoodNutritionDto> CalculateConsumedTotalsAsync(IEnumerable<ConsumptionItemDto> items, CancellationToken cancellationToken)
    {
        var totals = new FoodNutritionDto { FoodID = 0, FoodName = "Consumed total" };
        var ids = items.Select(i => i.FoodID).Distinct().ToList();
        var foods = new Dictionary<int, Food?>();
        foreach (var id in ids)
        {
            var food = await _foodRepository.GetByIdAsync(id, cancellationToken);
            foods[id] = food;
        }

        foreach (var it in items)
        {
            if (!foods.TryGetValue(it.FoodID, out var food) || food == null || !food.IsActive) continue;
            var qty = it.Quantity <= 0 ? 1m : it.Quantity;
            totals.Calories += food.Calories * qty;
            totals.Protein += food.Protein * qty;
            totals.Carb += food.Carb * qty;
            totals.Fat += food.Fat * qty;
            totals.Fiber = (totals.Fiber ?? 0m) + (food.Fiber ?? 0m) * qty;
            totals.VitaminA = (totals.VitaminA ?? 0m) + (food.VitaminA ?? 0m) * qty;
            totals.VitaminC = (totals.VitaminC ?? 0m) + (food.VitaminC ?? 0m) * qty;
            totals.VitaminD = (totals.VitaminD ?? 0m) + (food.VitaminD ?? 0m) * qty;
            totals.Calcium = (totals.Calcium ?? 0m) + (food.Calcium ?? 0m) * qty;
            totals.Iron = (totals.Iron ?? 0m) + (food.Iron ?? 0m) * qty;
            totals.Zinc = (totals.Zinc ?? 0m) + (food.Zinc ?? 0m) * qty;
            totals.Magnesium = (totals.Magnesium ?? 0m) + (food.Magnesium ?? 0m) * qty;
        }

        totals.Calories = Math.Round(totals.Calories, 1);
        totals.Protein = Math.Round(totals.Protein, 1);
        totals.Carb = Math.Round(totals.Carb, 1);
        totals.Fat = Math.Round(totals.Fat, 1);
        totals.Fiber = Math.Round(totals.Fiber ?? 0m, 1);
        totals.VitaminA = Math.Round(totals.VitaminA ?? 0m, 1);
        totals.VitaminC = Math.Round(totals.VitaminC ?? 0m, 1);
        totals.VitaminD = Math.Round(totals.VitaminD ?? 0m, 1);
        totals.Calcium = Math.Round(totals.Calcium ?? 0m, 1);
        totals.Iron = Math.Round(totals.Iron ?? 0m, 1);
        totals.Zinc = Math.Round(totals.Zinc ?? 0m, 1);
        totals.Magnesium = Math.Round(totals.Magnesium ?? 0m, 1);
        return totals;
    }

    private static NutritionResultDto Fail(string message) => new() { Success = false, Message = message };

    private static decimal CalculateTargetCalories(
        decimal maintenanceCalories,
        decimal bmr,
        UserGoal? activeGoal)
    {
        var configuredTarget = activeGoal?.TargetCalories.GetValueOrDefault() ?? 0m;
        if (configuredTarget > 0)
            return configuredTarget;

        var goalName = activeGoal?.Goal?.GoalName;
        if (string.IsNullOrWhiteSpace(goalName))
            return maintenanceCalories;

        var normalizedName = RemoveDiacritics(goalName)
            .Replace('đ', 'd')
            .ToLowerInvariant();

        if (normalizedName.Contains("giam can") ||
            normalizedName.Contains("giam mo") ||
            normalizedName.Contains("weight loss") ||
            normalizedName.Contains("lose weight"))
        {
            return Math.Max(bmr, maintenanceCalories * 0.85m);
        }

        if (normalizedName.Contains("tang can") ||
            normalizedName.Contains("tang co") ||
            normalizedName.Contains("weight gain") ||
            normalizedName.Contains("muscle"))
        {
            return maintenanceCalories * 1.1m;
        }

        return maintenanceCalories;
    }

    private static string RemoveDiacritics(string value)
    {
        var normalizedValue = value.Normalize(NormalizationForm.FormD);
        var result = new StringBuilder(normalizedValue.Length);
        foreach (var character in normalizedValue)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(character) != UnicodeCategory.NonSpacingMark)
                result.Append(character);
        }

        return result.ToString().Normalize(NormalizationForm.FormC);
    }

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
