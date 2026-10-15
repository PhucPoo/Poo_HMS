using Microsoft.Extensions.Logging;
using Poo_HMS.Application.Goals.DTOs;
using Poo_HMS.Application.Goals.Interfaces;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.Goals.Services;

public class GoalService : IGoalService
{
    private readonly IHealthProfileRepository _healthProfileRepository;
    private readonly ILogger<GoalService> _logger;

    // 7700 kcal per kg is a common approximation for human adipose tissue energy (use carefully)
    private const decimal KcalPerKg = 7700m;

    public GoalService(IHealthProfileRepository healthProfileRepository, ILogger<GoalService> logger)
    {
        _healthProfileRepository = healthProfileRepository;
        _logger = logger;
    }

    public async Task<GoalResultDto> SuggestGoalsAsync(GoalRequestDto request, CancellationToken cancellationToken = default)
    {
        if (request is null) return new GoalResultDto { Success = false, Message = "Request is required." };

        var hp = await _healthProfileRepository.GetByUserIdAsync(request.UserID, cancellationToken);
        if (hp is null)
            return new GoalResultDto { Success = false, Message = "Health profile not found for user." };

        var currentWeight = hp.Weight;
        var targetWeight = request.TargetWeightKg;
        var targetDate = request.TargetDateUtc?.Date ?? DateTime.UtcNow.Date.AddDays(30);
        var days = Math.Max(1, (int)(targetDate - DateTime.UtcNow.Date).TotalDays);

        var weightDiff = targetWeight - currentWeight; // positive => gain, negative => loss
        var totalCaloriesChange = weightDiff * KcalPerKg;
        var dailyCalorieDelta = Math.Round(totalCaloriesChange / days, 1);

        // Use TDEE when available; fallback compute BMR * activity multiplier
        var tdee = hp.TDEE ?? CalculateBmr(hp.Weight, hp.Height, hp.Age, hp.Gender) * ActivityMultiplier(request.ActivityLevel ?? hp.ActivityLevel);

        var recommendedCalories = Math.Round(tdee + dailyCalorieDelta, 0);

        // Macros: baseline split (protein 25% kcal, fat 25%, carbs 50%)
        var proteinKcal = recommendedCalories * 0.25m;
        var fatKcal = recommendedCalories * 0.25m;
        var carbKcal = recommendedCalories * 0.50m;

        var proteinGrams = Math.Round(proteinKcal / 4m, 1);
        var fatGrams = Math.Round(fatKcal / 9m, 1);
        var carbGrams = Math.Round(carbKcal / 4m, 1);

        // Water: simple recommendation 30-35 ml per kg; use 35 ml/kg
        var waterMl = (int)Math.Round(currentWeight * 35m);

        // Weekly weight change estimate
        var weeklyChangeKg = days >= 7 ? Math.Round((weightDiff / days) * 7m, 2) : Math.Round(weightDiff, 2);

        var notes = BuildNotesForConditions(request.Conditions);

        var suggestion = new GoalSuggestionDto
        {
            CurrentWeightKg = currentWeight,
            TargetWeightKg = targetWeight,
            DaysUntilTarget = days,
            EstimatedWeeklyWeightChangeKg = weeklyChangeKg,
            DailyCaloriesTarget = recommendedCalories,
            RecommendedWaterMlPerDay = waterMl,
            ProteinGramsPerDay = proteinGrams,
            CarbGramsPerDay = carbGrams,
            FatGramsPerDay = fatGrams,
            Notes = notes
        };

        return new GoalResultDto
        {
            Success = true,
            Message = "Goal suggestion calculated.",
            Data = suggestion
        };
    }

    private static string? BuildNotesForConditions(List<string>? conditions)
    {
        if (conditions == null || conditions.Count == 0) return null;
        var sb = new System.Text.StringBuilder();
        if (conditions.Contains("diabetes", StringComparer.OrdinalIgnoreCase))
            sb.Append("For diabetes: prefer low glycemic index carbs, prioritize fiber and consistent carbohydrate distribution. ");
        if (conditions.Contains("dyslipidemia", StringComparer.OrdinalIgnoreCase))
            sb.Append("For dyslipidemia: reduce saturated fat, emphasize MUFAs/PUFAs and oily fish. ");
        if (conditions.Contains("cardiovascular", StringComparer.OrdinalIgnoreCase))
            sb.Append("For cardiovascular risk: lower sodium, increase soluble fiber and omega-3 sources. ");
        return sb.ToString().Trim();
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