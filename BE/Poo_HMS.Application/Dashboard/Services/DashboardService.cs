using System.Linq;
using Poo_HMS.Application.Dashboard.DTOs;
using Poo_HMS.Application.Dashboard.Interfaces;
using Poo_HMS.Application.HealthProfiles.DTOs;
using Poo_HMS.Application.MealPlans.DTOs;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.Dashboard.Services;

public class DashboardService : IDashboardService
{
    private readonly IUserRepository _userRepository;
    private readonly IFoodRepository _foodRepository;
    private readonly IMealPlanRepository _mealPlanRepository;
    private readonly IExerciseRepository _exerciseRepository;
    private readonly IWorkoutRepository _workoutRepository;
    private readonly IHealthProfileRepository _healthProfileRepository;
    private readonly IProgressRepository _progressRepository;

    public DashboardService(
        IUserRepository userRepository,
        IFoodRepository foodRepository,
        IMealPlanRepository mealPlanRepository,
        IExerciseRepository exerciseRepository,
        IWorkoutRepository workoutRepository,
        IHealthProfileRepository healthProfileRepository,
        IProgressRepository progressRepository)
    {
        _userRepository = userRepository;
        _foodRepository = foodRepository;
        _mealPlanRepository = mealPlanRepository;
        _exerciseRepository = exerciseRepository;
        _workoutRepository = workoutRepository;
        _healthProfileRepository = healthProfileRepository;
        _progressRepository = progressRepository;
    }

    public async Task<DashboardResultDto<UserDashboardDto>> GetUserDashboardAsync(int userId, CancellationToken cancellationToken = default)
    {
        var hp = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var meal = await _mealPlanRepository.GetByUserAndDateAsync(userId, today, cancellationToken);
        var progress = await _progressRepository.GetByUserAndDateAsync(userId, today, cancellationToken);

        var dto = new UserDashboardDto
        {
            HealthProfile = hp != null ? new HealthProfileDto
            {
                HealthProfileID = hp.HealthProfileID,
                UserID = hp.UserID,
                Age = hp.Age,
                Gender = hp.Gender,
                Height = hp.Height,
                Weight = hp.Weight,
                BMI = hp.BMI,
                BMR = hp.BMR,
                TDEE = hp.TDEE,
                ActivityLevel = hp.ActivityLevel
            } : null,
            CurrentWeight = progress?.Weight ?? hp?.Weight,
            CurrentBmi = progress?.BMI ?? hp?.BMI,
            Tdee = hp?.TDEE,
            TodayMealPlan = meal != null ? MapMealPlanToDto(meal) : null,
            Notifications = null
        };

        return new DashboardResultDto<UserDashboardDto> { Success = true, Message = "User dashboard retrieved.", Data = dto };
    }

    public async Task<DashboardResultDto<AdminDashboardDto>> GetAdminDashboardAsync(CancellationToken cancellationToken = default)
    {
        var totalUsers = await _userRepository.CountAsync(null, cancellationToken);
        var totalFoods = await _foodRepository.CountAsync(null, cancellationToken);
        var totalMealPlans = await _mealPlanRepository.CountAsync(null, cancellationToken);
        var totalExercises = await _exerciseRepository.CountAsync(null, cancellationToken);
        var totalWorkouts = await _workoutRepository.CountAsync(null, cancellationToken);
        var healthProfiles = await _healthProfileRepository.GetAllAsync(cancellationToken);
        var totalHealthProfiles = healthProfiles.Count;
        var avgBmi = healthProfiles.Any() ? Math.Round(healthProfiles.Average(h => h.BMI ?? 0m), 2) : (decimal?)null;

        var adminDto = new AdminDashboardDto
        {
            TotalUsers = totalUsers,
            TotalFoods = totalFoods,
            TotalMealPlans = totalMealPlans,
            TotalExercises = totalExercises,
            TotalWorkouts = totalWorkouts,
            TotalHealthProfiles = totalHealthProfiles,
            AverageBmi = avgBmi
        };

        return new DashboardResultDto<AdminDashboardDto> { Success = true, Message = "Admin dashboard retrieved.", Data = adminDto };
    }

    private static MealPlanDto MapMealPlanToDto(Domain.Entities.MealPlan mp)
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
                Calories = d.Food?.Calories,
                Protein = d.Food?.Protein,
                Carb = d.Food?.Carb,
                Fat = d.Food?.Fat,
                FoodName = d.Food?.FoodName
            }).ToList()
        };
    }
}
