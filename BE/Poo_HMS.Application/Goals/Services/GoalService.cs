using Microsoft.Extensions.Logging;
using Poo_HMS.Application.Goals.DTOs;
using Poo_HMS.Application.Goals.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.Goals.Services;

public class GoalService : IGoalService
{
    private readonly IHealthProfileRepository _healthProfileRepository;
    private readonly IRepository<Goal> _goalRepository;
    private readonly IRepository<UserGoal> _userGoalRepository;
    private readonly IRepository<User> _userRepository;
    private readonly ILogger<GoalService> _logger;

    // 7700 kcal per kg is a common approximation for human adipose tissue energy (use carefully)
    private const decimal KcalPerKg = 7700m;

    public GoalService(
        IHealthProfileRepository healthProfileRepository,
        IRepository<Goal> goalRepository,
        IRepository<UserGoal> userGoalRepository,
        IRepository<User> userRepository,
        ILogger<GoalService> logger)
    {
        _healthProfileRepository = healthProfileRepository;
        _goalRepository = goalRepository;
        _userGoalRepository = userGoalRepository;
        _userRepository = userRepository;
        _logger = logger;
    }

    public async Task<UserGoalResultDto> GetAvailableGoalsAsync(CancellationToken cancellationToken = default)
    {
        var goals = await _goalRepository.GetAllAsync(cancellationToken);
        return new UserGoalResultDto
        {
            Success = true,
            Message = "Available health goals retrieved.",
            Items = goals
                .OrderBy(goal => goal.GoalID)
                .Select(goal => new GoalOptionDto
                {
                    GoalID = goal.GoalID,
                    GoalName = goal.GoalName,
                    Description = goal.Description
                })
                .ToList()
        };
    }

    public async Task<UserGoalResultDto> GetUserGoalAsync(int userId, CancellationToken cancellationToken = default)
    {
        var userGoals = await _userGoalRepository.FindAsync(
            goal => goal.UserID == userId && goal.Status == "Active",
            cancellationToken);
        var activeGoal = userGoals.OrderByDescending(goal => goal.StartDate).FirstOrDefault();
        if (activeGoal == null)
        {
            return new UserGoalResultDto
            {
                Success = true,
                Message = "No active health goal.",
                Data = null
            };
        }

        var goal = await _goalRepository.GetByIdAsync(activeGoal.GoalID, cancellationToken);
        if (goal == null)
        {
            return new UserGoalResultDto
            {
                Success = false,
                Message = "The selected health goal no longer exists."
            };
        }

        return new UserGoalResultDto
        {
            Success = true,
            Message = "Active health goal retrieved.",
            Data = MapUserGoal(activeGoal, goal.GoalName)
        };
    }

    public async Task<UserGoalResultDto> SaveUserGoalAsync(
        int userId,
        SaveUserGoalRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user == null)
        {
            return new UserGoalResultDto { Success = false, Message = "User not found." };
        }

        var goal = await _goalRepository.GetByIdAsync(request.GoalID, cancellationToken);
        if (goal == null)
        {
            return new UserGoalResultDto { Success = false, Message = "Health goal not found." };
        }

        if (request.TargetWeightKg is < 20m or > 300m)
        {
            return new UserGoalResultDto
            {
                Success = false,
                Message = "Cân nặng mục tiêu cần nằm trong khoảng từ 20 đến 300 kg."
            };
        }

        if (request.TargetWeightKg.HasValue)
        {
            var healthProfile = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
            if (healthProfile == null)
            {
                return new UserGoalResultDto
                {
                    Success = false,
                    Message = "Vui lòng cập nhật cân nặng hiện tại trong hồ sơ sức khỏe."
                };
            }

            var monthlyChange = request.TargetWeightKg.Value - healthProfile.Weight;
            if (monthlyChange < -5m || monthlyChange > 5m)
            {
                return new UserGoalResultDto
                {
                    Success = false,
                    Message = $"Mục tiêu không khả dụng: mức thay đổi là {monthlyChange:0.##} kg/tháng. Mức cho phép từ -5 đến +5 kg/tháng."
                };
            }
        }

        var userGoals = await _userGoalRepository.FindAsync(
            item => item.UserID == userId && item.Status == "Active",
            cancellationToken);
        var activeGoal = userGoals.OrderByDescending(item => item.StartDate).FirstOrDefault();
        var today = DateOnly.FromDateTime(DateTime.UtcNow);

        foreach (var previousGoal in userGoals.Where(item => item != activeGoal))
        {
            previousGoal.Status = "Inactive";
            previousGoal.EndDate = today;
            _userGoalRepository.Update(previousGoal);
        }

        if (activeGoal == null)
        {
            activeGoal = new UserGoal
            {
                UserID = userId,
                GoalID = goal.GoalID,
                TargetWeightKg = request.TargetWeightKg,
                StartDate = today,
                Status = "Active"
            };

            SetMacroTargets(activeGoal, goal.GoalName);
            await _userGoalRepository.AddAsync(activeGoal, cancellationToken);
        }
        else
        {
            activeGoal.GoalID = goal.GoalID;
            activeGoal.TargetWeightKg = request.TargetWeightKg;
            activeGoal.StartDate = today;
            SetMacroTargets(activeGoal, goal.GoalName);
            _userGoalRepository.Update(activeGoal);
        }

        await _userGoalRepository.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Saved health goal {GoalId} for user {UserId}.", goal.GoalID, userId);
        return new UserGoalResultDto
        {
            Success = true,
            Message = "Health goal saved.",
            Data = MapUserGoal(activeGoal, goal.GoalName)
        };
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

    private static UserGoalDto MapUserGoal(UserGoal userGoal, string goalName)
    {
        return new UserGoalDto
        {
            UserGoalID = userGoal.UserGoalID,
            GoalID = userGoal.GoalID,
            GoalName = goalName,
            TargetWeightKg = userGoal.TargetWeightKg,
            TargetCalories = userGoal.TargetCalories,
            ProteinPercent = userGoal.ProteinPercent,
            CarbPercent = userGoal.CarbPercent,
            FatPercent = userGoal.FatPercent,
            StartDate = userGoal.StartDate
        };
    }

    private static void SetMacroTargets(UserGoal userGoal, string goalName)
    {
        var normalizedName = goalName
            .Normalize(System.Text.NormalizationForm.FormD)
            .Where(character => System.Globalization.CharUnicodeInfo.GetUnicodeCategory(character) !=
                System.Globalization.UnicodeCategory.NonSpacingMark)
            .Aggregate(new System.Text.StringBuilder(), (builder, character) => builder.Append(character))
            .ToString()
            .Replace('đ', 'd')
            .Replace('Đ', 'D')
            .ToLowerInvariant();

        if (normalizedName.Contains("giam") || normalizedName.Contains("loss"))
        {
            userGoal.ProteinPercent = 30m;
            userGoal.CarbPercent = 40m;
            userGoal.FatPercent = 30m;
        }
        else if (normalizedName.Contains("tang") || normalizedName.Contains("gain") ||
                 normalizedName.Contains("muscle"))
        {
            userGoal.ProteinPercent = 30m;
            userGoal.CarbPercent = 45m;
            userGoal.FatPercent = 25m;
        }
        else
        {
            userGoal.ProteinPercent = 25m;
            userGoal.CarbPercent = 50m;
            userGoal.FatPercent = 25m;
        }

        userGoal.TargetCalories = null;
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