using Poo_HMS.Application.Foods.Services;
using Poo_HMS.Application.MealPlans.DTOs;
using Poo_HMS.Application.MealPlans.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;
using System.Globalization;
using System.Text;

namespace Poo_HMS.Application.MealPlans.Services;

public class MealPlanService : IMealPlanService
{
    private sealed record RankedMealPlanCandidate(
        IReadOnlyList<(Food Food, string MealType, decimal Quantity)> Items,
        MealPlanScoreDto Score);

    private static readonly string[] DiabetesFoodKeywords =
    [
        "nuoc ngot", "tra sua", "banh kem", "banh ngot", "keo", "che",
        "kem", "sua dac", "mut", "siro", "nuoc tang luc", "gao nep", "xoi",
        "mi goi", "banh mi trang", "sugar", "syrup", "sweetened"
    ];

    private static readonly string[] CardiovascularFoodKeywords =
    [
        "xuc xich", "lap xuong", "thit xong khoi", "thit nguoi", "thit muoi",
        "do hop", "mi goi", "ga ran", "khoai tay chien", "do chien", "thuc an nhanh",
        "dua muoi", "ca muoi", "noi tang", "thit mo", "mo heo", "saturated fat",
        "processed meat", "high sodium", "do kho", "mam", "cha lua", "nuoc mam",
        "nuoc tuong", "hat nem"
    ];

    private static readonly string[] GastricIrritantKeywords =
    [
        "ruou", "bia", "coffee", "ca phe", "tra dac", "nuoc co gas", "nuoc ngot co gas",
        "gastric", "soda", "ot", "tieu", "cay", "giam", "chanh", "qua me"
    ];

    private static readonly string[] FruitFoodKeywords =
    [
        "chuoi", "tao", "cam", "xoai", "buoi", "le", "nho", "dua hau",
        "thanh long", "dau tay", "oi", "du du", "kiwi", "dua", "thom",
        "mit", "mang cut", "sau rieng", "bo", "man", "vai", "nhan"
    ];

    private readonly IMealPlanRepository _mealPlanRepository;
    private readonly IRepository<MealPlanDetail> _detailRepository;
    private readonly IFoodRepository _foodRepository;
    private readonly IHealthProfileRepository _healthProfileRepository;
    private readonly IRepository<UserGoal> _userGoalRepository;
    private readonly IRepository<Goal> _goalRepository;
    private readonly IRepository<Role> _roleRepository;
    private readonly IUserRepository _userRepository;
    private readonly IRepository<Notification> _notificationRepository;
    private readonly IRepository<FavoriteFood> _favoriteFoodRepository;

    public MealPlanService(
        IMealPlanRepository mealPlanRepository,
        IRepository<MealPlanDetail> detailRepository,
        IFoodRepository foodRepository,
        IHealthProfileRepository healthProfileRepository,
        IRepository<UserGoal> userGoalRepository,
        IRepository<Goal> goalRepository,
        IRepository<Role> roleRepository,
        IUserRepository userRepository,
        IRepository<Notification> notificationRepository,
        IRepository<FavoriteFood> favoriteFoodRepository)
    {
        _mealPlanRepository = mealPlanRepository;
        _detailRepository = detailRepository;
        _foodRepository = foodRepository;
        _healthProfileRepository = healthProfileRepository;
        _userGoalRepository = userGoalRepository;
        _goalRepository = goalRepository;
        _roleRepository = roleRepository;
        _userRepository = userRepository;
        _notificationRepository = notificationRepository;
        _favoriteFoodRepository = favoriteFoodRepository;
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

    public Task<MealPlanResultDto> GetMealPlanScoreAsync(
        int userId,
        DateOnly date,
        CancellationToken cancellationToken = default)
    {
        return CalculateMealPlanScoreAsync(userId, date, allowPending: false, cancellationToken);
    }

    public Task<MealPlanResultDto> PreviewMealPlanScoreAsync(
        int userId,
        CreateMealPlanRequestDto request,
        CancellationToken cancellationToken = default)
    {
        if (request.PlanDate is not DateOnly date)
            return Task.FromResult(Fail("Cần chọn ngày thực đơn để chấm điểm."));
        if (request.Items is not { Count: > 0 })
            return Task.FromResult(Fail("Thực đơn chưa có món ăn để chấm điểm."));
        if (request.Items.Any(item => item.FoodID <= 0 || item.Quantity <= 0))
            return Task.FromResult(Fail("Món ăn và số lượng phải hợp lệ để chấm điểm."));

        var details = request.Items.Select(item => new MealPlanDetail
        {
            FoodID = item.FoodID,
            Quantity = item.Quantity
        }).ToList();
        return ScoreMealPlanItemsAsync(userId, date, details, cancellationToken);
    }

    public async Task<MealPlanResultDto> GetTargetCaloriesAsync(
        int userId,
        DateOnly date,
        CancellationToken cancellationToken = default)
    {
        var healthProfile = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        if (healthProfile is null)
            return Fail("Bạn cần hoàn thành hồ sơ sức khỏe để xác định mục tiêu kcal.");

        return await GetTargetCaloriesAsync(userId, date, healthProfile, cancellationToken);
    }

    private async Task<MealPlanResultDto> GetTargetCaloriesAsync(
        int userId,
        DateOnly date,
        HealthProfile healthProfile,
        CancellationToken cancellationToken)
    {
        var activeGoals = await _userGoalRepository.FindAsync(
            goal => goal.UserID == userId &&
                goal.Status == "Active" &&
                goal.StartDate <= date &&
                (!goal.EndDate.HasValue || goal.EndDate.Value >= date),
            cancellationToken);
        var activeGoal = activeGoals
            .OrderByDescending(goal => goal.StartDate)
            .FirstOrDefault();
        if (activeGoal is null)
            return Fail("Bạn cần có mục tiêu sức khỏe đang hoạt động trong ngày đã chọn để xác định mục tiêu kcal.");

        var goal = await _goalRepository.GetByIdAsync(activeGoal.GoalID, cancellationToken);
        var targetCalories = CalculateTargetCalories(
            healthProfile,
            activeGoal,
            GetGoalType(goal?.GoalName ?? string.Empty));
        if (targetCalories <= 0)
            return Fail("Không thể xác định nhu cầu năng lượng từ hồ sơ sức khỏe của bạn.");

        return new MealPlanResultDto
        {
            Success = true,
            Message = "Đã xác định mục tiêu kcal.",
            TargetCalories = targetCalories
        };
    }

    private async Task<MealPlanResultDto> CalculateMealPlanScoreAsync(
        int userId,
        DateOnly date,
        bool allowPending,
        CancellationToken cancellationToken)
    {
        var mealPlan = await _mealPlanRepository.GetByUserAndDateAsync(userId, date, cancellationToken);
        if (mealPlan is null)
            return Fail("Meal plan not found.");
        if (!allowPending && !string.Equals(mealPlan.Status, "Active", StringComparison.OrdinalIgnoreCase))
            return Fail("Chỉ thực đơn đang sử dụng mới được chấm điểm.");

        var details = mealPlan.MealPlanDetails?.Where(IsDetailActive).ToList() ?? [];
        var result = await ScoreMealPlanItemsAsync(userId, date, details, cancellationToken);
        if (result.Success && result.Score is not null)
        {
            mealPlan.MealPlanScore = result.Score.TotalScore;
            _mealPlanRepository.Update(mealPlan);
            await _mealPlanRepository.SaveChangesAsync(cancellationToken);
        }
        return result;
    }

    private async Task<MealPlanResultDto> ScoreMealPlanItemsAsync(
        int userId,
        DateOnly date,
        IReadOnlyList<MealPlanDetail> details,
        CancellationToken cancellationToken)
    {
        if (details.Count == 0)
            return Fail("Thực đơn chưa có món ăn để chấm điểm.");

        var healthProfile = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        if (healthProfile is null)
            return Fail("Bạn cần hoàn thành hồ sơ sức khỏe để xác định mục tiêu kcal.");

        var targetResult = await GetTargetCaloriesAsync(userId, date, healthProfile, cancellationToken);
        if (!targetResult.Success)
            return targetResult;
        if (targetResult.TargetCalories is not decimal targetCalories)
            return Fail("Không thể xác định nhu cầu năng lượng từ hồ sơ sức khỏe của bạn.");

        var userDiseases = await _healthProfileRepository.GetUserDiseasesAsync(userId, cancellationToken);
        var diseaseNames = userDiseases.Count > 0
            ? userDiseases.Select(item => item.Disease.DiseaseName).ToList()
            : SplitProfileValues(healthProfile.DietaryConditions)
                .Where(name => !IsNoDiseaseCondition(name))
                .ToList();
        var userAllergies = await _healthProfileRepository.GetUserAllergiesAsync(userId, cancellationToken);
        var allergyNames = userAllergies
            .Select(item => item.Allergy.Name)
            .Concat(SplitProfileValues(healthProfile.AvoidedIngredients))
            .Where(name => !string.IsNullOrWhiteSpace(name) && !IsNoAllergyCondition(name))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
        if (diseaseNames.Any(name =>
                !IsDiabetesCondition(name) &&
                !IsCardiovascularCondition(name) &&
                !IsGastricCondition(name)))
        {
            return Fail(
                "Chưa thể chấm điểm bệnh lý cho một số bệnh đã chọn vì hệ thống chưa có quy tắc đánh giá tương ứng.");
        }

        var preferences = await GetFavoritePreferencesAsync(userId, cancellationToken);
        var safeDishCount = 0;
        var scoredFoodItems = new List<(Food Food, decimal Quantity)>(details.Count);
        decimal proteinGrams = 0;
        decimal carbGrams = 0;
        decimal fatGrams = 0;
        decimal menuCalories = 0;

        foreach (var detail in details)
        {
            var food = await _foodRepository.GetWithIngredientsAsync(detail.FoodID, cancellationToken);
            if (food is null)
                return Fail($"Không tìm thấy món ăn #{detail.FoodID} trong thực đơn.");

            var foodSignals = new[] { food.FoodName }
                .Concat(food.FoodIngredients.Select(item => item.Ingredient.IngredientName))
                .Where(signal => !string.IsNullOrWhiteSpace(signal))
                .Select(signal => signal!)
                .ToList();
            var diseaseWarnings = BuildDiseaseWarnings(
                diseaseNames,
                foodSignals,
                food.Carb * detail.Quantity,
                food.Fat * detail.Quantity);
            var allergyWarnings = allergyNames
                .Where(allergy => GetAllergenKeywords(allergy)
                    .Any(keyword => foodSignals.Any(signal => ContainsAllergenTerm(signal, keyword))))
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList();
            if (diseaseWarnings.Count == 0 && allergyWarnings.Count == 0)
                safeDishCount++;

            scoredFoodItems.Add((food, detail.Quantity));
            menuCalories += food.Calories * detail.Quantity;
            proteinGrams += food.Protein * detail.Quantity;
            carbGrams += food.Carb * detail.Quantity;
            fatGrams += food.Fat * detail.Quantity;
        }

        var goalScore = 100m * Math.Max(
            0m,
            1m - Math.Abs(menuCalories - targetCalories) / targetCalories);
        var diseaseScore = safeDishCount == details.Count
            ? CalculateDiseaseNutritionScore(scoredFoodItems, diseaseNames)
            : 0m;
        var proteinEnergy = proteinGrams * 4m;
        var carbEnergy = carbGrams * 4m;
        var fatEnergy = fatGrams * 9m;
        var macroEnergy = proteinEnergy + carbEnergy + fatEnergy;
        var proteinPercentage = macroEnergy > 0 ? proteinEnergy / macroEnergy * 100m : 0m;
        var carbPercentage = macroEnergy > 0 ? carbEnergy / macroEnergy * 100m : 0m;
        var fatPercentage = macroEnergy > 0 ? fatEnergy / macroEnergy * 100m : 0m;
        var balanceScore = macroEnergy > 0
            ? 100m * Math.Max(
                0m,
                1m - (
                    Math.Abs(proteinPercentage - 20m) / 20m +
                    Math.Abs(carbPercentage - 50m) / 50m +
                    Math.Abs(fatPercentage - 30m) / 30m) / 3m)
            : 0m;

        var favoriteScore = CalculateFavoriteScore(
            preferences.Count > 0,
            preferences.Count > 0 && scoredFoodItems.Any(item => MatchFavoritePreferences(item.Food, preferences).Count > 0));
        var score = new MealPlanScoreDto
        {
            TotalScore = CalculateTotalMealPlanScore(goalScore, diseaseScore, balanceScore, favoriteScore),
            GoalScore = goalScore,
            DiseaseScore = diseaseScore,
            BalanceScore = balanceScore,
            FavoriteScore = favoriteScore,
            MenuCalories = menuCalories,
            TargetCalories = targetCalories,
            ProteinPercentage = proteinPercentage,
            CarbPercentage = carbPercentage,
            FatPercentage = fatPercentage,
            SafeDishCount = safeDishCount,
            TotalDishCount = details.Count
        };
        return new MealPlanResultDto
        {
            Success = true,
            Message = "Đã chấm điểm thực đơn.",
            Score = score
        };
    }

    public async Task<MealPlanResultDto> GetMealPlanDetailAsync(int mealPlanId, CancellationToken cancellationToken = default)
    {
        var mp = await _mealPlanRepository.GetWithDetailsAsync(mealPlanId, cancellationToken);
        if (mp == null) return Fail("Meal plan not found.");
        return Success("Meal plan details.", MapToDto(mp));
    }

    public async Task<MealPlanResultDto> GetFoodWarningsAsync(
        int userId,
        int foodId,
        CancellationToken cancellationToken = default)
    {
        var food = await _foodRepository.GetByIdAsync(foodId, cancellationToken);
        if (food is null || !food.IsActive) return Fail("Food not found or no longer available.");

        var result = new MealPlanResultDto
        {
            Success = true,
            Message = "Food warnings retrieved.",
            Warnings = await BuildFoodWarningsAsync(
                userId,
                foodId,
                food.Carb,
                food.Fat,
                cancellationToken)
        };
        return result;
    }

    public async Task<MealPlanResultDto> CreateMealPlanAsync(int userId, CreateMealPlanRequestDto request, CancellationToken cancellationToken = default)
    {
        var planDate = request.PlanDate ?? DateOnly.FromDateTime(DateTime.UtcNow);
        var existing = await _mealPlanRepository.GetByUserAndDateAsync(userId, planDate, cancellationToken);
        if (existing != null) return Fail("Meal plan already exists for this date.");
        var warnings = new List<string>();
        var validatedItems = new List<(CreateMealPlanItemDto Item, Food Food)>();

        if (request.Items != null)
        {
            foreach (var item in request.Items)
            {
                var food = await _foodRepository.GetWithCategoryAsync(item.FoodID, cancellationToken);
                if (food == null || !food.IsActive) return Fail("Food not found or no longer available.");

                var restriction = GetMealTypeRestriction(food, item.MealType);
                if (restriction != null) return Fail(restriction);

                validatedItems.Add((item, food));
            }
        }

        validatedItems = MergeDuplicateItems(validatedItems);
        var compositionError = ValidateMealPlanComposition(validatedItems);
        if (compositionError is not null)
            return Fail(compositionError);

        var mp = new MealPlan
        {
            UserID = userId,
            PlanDate = planDate,
            Notes = request.Notes,
            Status = "Pending"
        };

        await _mealPlanRepository.AddAsync(mp, cancellationToken);

        foreach (var (item, food) in validatedItems)
        {
            warnings.AddRange(await BuildFoodWarningsAsync(
                userId,
                item.FoodID,
                food.Carb * item.Quantity,
                food.Fat * item.Quantity,
                cancellationToken));
            var detail = new MealPlanDetail
            {
                MealPlan = mp,
                FoodID = item.FoodID,
                MealType = item.MealType,
                Quantity = item.Quantity
            };
            await _detailRepository.AddAsync(detail, cancellationToken);
        }

        await AddPendingMealPlanNotificationsAsync(userId, planDate, cancellationToken);
        await _mealPlanRepository.SaveChangesAsync(cancellationToken);
        await RecalculateTotalsAsync(mp, cancellationToken);
        var scoreResult = await CalculateMealPlanScoreAsync(userId, planDate, allowPending: true, cancellationToken);
        if (!scoreResult.Success)
            warnings.Add($"Chưa thể tự động tính điểm thực đơn: {scoreResult.Message}");

        var result = Success("Meal plan created.", MapToDto(mp));
        result.Warnings = warnings.Distinct(StringComparer.Ordinal).ToList();
        return result;
    }

    public async Task<MealPlanResultDto> SubmitMealPlanAsync(
        int userId,
        int mealPlanId,
        CreateMealPlanRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var mealPlan = await _mealPlanRepository.GetWithDetailsAsync(mealPlanId, cancellationToken);
        if (mealPlan is null || mealPlan.UserID != userId)
            return Fail("Meal plan not found.");
        if (string.Equals(mealPlan.Status, "Pending", StringComparison.OrdinalIgnoreCase))
            return Fail("Thực đơn đang chờ duyệt và không thể chỉnh sửa.");
        if (request.Items is not { Count: > 0 })
            return Fail("Thực đơn cần có ít nhất một món ăn.");

        var validatedItems = new List<(CreateMealPlanItemDto Item, Food Food)>();
        foreach (var item in request.Items)
        {
            var food = await _foodRepository.GetWithCategoryAsync(item.FoodID, cancellationToken);
            if (food is null || !food.IsActive) return Fail("Food not found or no longer available.");
            var restriction = GetMealTypeRestriction(food, item.MealType);
            if (restriction is not null) return Fail(restriction);
            validatedItems.Add((item, food));
        }
        validatedItems = MergeDuplicateItems(validatedItems);
        var compositionError = ValidateMealPlanComposition(validatedItems);
        if (compositionError is not null)
            return Fail(compositionError);

        _detailRepository.RemoveRange(mealPlan.MealPlanDetails);
        foreach (var (item, _) in validatedItems)
        {
            await _detailRepository.AddAsync(new MealPlanDetail
            {
                MealPlanID = mealPlanId,
                FoodID = item.FoodID,
                MealType = item.MealType,
                Quantity = item.Quantity
            }, cancellationToken);
        }

        if (request.Notes is not null) mealPlan.Notes = request.Notes;
        mealPlan.Status = "Pending";
        mealPlan.RejectionReason = null;
        mealPlan.UpdatedAt = DateTime.UtcNow;
        _mealPlanRepository.Update(mealPlan);
        await AddPendingMealPlanNotificationsAsync(userId, mealPlan.PlanDate, cancellationToken);
        await _mealPlanRepository.SaveChangesAsync(cancellationToken);
        await RecalculateTotalsAsync(mealPlan, cancellationToken);
        var scoreResult = await CalculateMealPlanScoreAsync(
            userId,
            mealPlan.PlanDate,
            allowPending: true,
            cancellationToken);
        var savedPlan = (await _mealPlanRepository.GetWithDetailsAsync(mealPlanId, cancellationToken))!;
        var result = Success("Đã gửi thực đơn để Admin duyệt.", MapToDto(savedPlan));
        if (!scoreResult.Success)
            result.Warnings = [$"Chưa thể tự động tính điểm thực đơn: {scoreResult.Message}"];
        return result;
    }

    private async Task AddPendingMealPlanNotificationsAsync(
        int userId,
        DateOnly planDate,
        CancellationToken cancellationToken)
    {
        var adminRole = await _roleRepository.FirstOrDefaultAsync(
            role => role.RoleName == "Admin",
            cancellationToken);
        if (adminRole is null)
            throw new InvalidOperationException("The Admin role is not configured.");

        var admins = await _userRepository.FindAsync(
            user => user.RoleID == adminRole.RoleID && user.Status == "Active",
            cancellationToken);
        if (admins.Count == 0)
            throw new InvalidOperationException("No active Admin accounts are available to review meal plans.");

        var submittingUser = await _userRepository.GetByIdAsync(userId, cancellationToken);
        var userName = submittingUser?.FullName ?? $"Người dùng #{userId}";
        await _notificationRepository.AddRangeAsync(
            admins.Select(admin => new Notification
            {
                UserID = admin.UserID,
                Title = "Có thực đơn mới cần duyệt",
                Message = $"{userName} đã gửi thực đơn ngày {planDate:dd/MM/yyyy} để chờ duyệt.",
                Type = "MealPlanPending",
                IsRead = false
            }),
            cancellationToken);
    }

    public async Task<MealPlanResultDto> GeneratePersonalizedMealPlanAsync(
        int userId,
        DateOnly planDate,
        CancellationToken cancellationToken = default)
    {
        var existingPlan = await _mealPlanRepository.GetByUserAndDateAsync(userId, planDate, cancellationToken);
        if (existingPlan != null)
            return Fail("Ngày đã chọn đã có thực đơn. Hãy chọn ngày khác để tạo thực đơn tự động.");

        var recommendations = await BuildPersonalizedMealPlanRecommendationsAsync(
            userId,
            planDate,
            cancellationToken);
        if (!recommendations.Success || recommendations.Items is not { Count: > 0 })
            return recommendations;

        var bestPlan = recommendations.Items[0];
        var savedPlan = await CreateMealPlanAsync(userId, new CreateMealPlanRequestDto
        {
            PlanDate = planDate,
            Notes = $"Thực đơn Knowledge-Based Recommendation (điểm {bestPlan.RecommendationScore?.TotalScore:0.0}/100).",
            Items = bestPlan.Details?.Select(detail => new CreateMealPlanItemDto
            {
                FoodID = detail.FoodID,
                MealType = detail.MealType,
                Quantity = detail.Quantity
            }).ToList()
        }, cancellationToken);

        if (!savedPlan.Success)
            return savedPlan;

        savedPlan.Warnings = recommendations.Warnings;
        savedPlan.Message = "Đã tạo thực đơn theo cơ sở tri thức và lưu phương án phù hợp nhất.";
        return savedPlan;
    }

    public Task<MealPlanResultDto> GetPersonalizedMealPlanRecommendationsAsync(
        int userId,
        DateOnly planDate,
        CancellationToken cancellationToken = default)
    {
        return BuildPersonalizedMealPlanRecommendationsAsync(userId, planDate, cancellationToken);
    }

    public async Task<MealPlanResultDto> GetWeeklyRecommendationsAsync(
        int userId, DateOnly weekStart, CancellationToken cancellationToken = default)
    {
        var dateError = ValidateWeekStart(weekStart);
        if (dateError is not null) return Fail(dateError);
        var existing = await _mealPlanRepository.GetByUserAndDateRangeAsync(
            userId, weekStart, weekStart.AddDays(6), cancellationToken);
        if (existing.Count > 0) return Fail("Tuần bạn chọn đã có ngày có thực đơn. Vui lòng chọn tuần khác.");

        var previous = await GetApprovedPreviousWeekAsync(userId, weekStart, cancellationToken);
        var options = new List<List<(string Signature, MealPlanDto Plan)>>();
        var warnings = new HashSet<string>(StringComparer.Ordinal);
        for (var i = 0; i < 7; i++)
        {
            var date = weekStart.AddDays(i);
            var result = await BuildPersonalizedMealPlanRecommendationsAsync(userId, date, cancellationToken, forWeek: true);
            if (!result.Success || result.Items is null || result.Items.Count == 0)
                return Fail($"Không thể gợi ý ngày {date:dd/MM/yyyy}: {result.Message}");
            foreach (var warning in result.Warnings ?? []) warnings.Add(warning);
            previous.TryGetValue(date.AddDays(-7), out var previousSignatures);
            var candidates = result.Items
                .Where(plan => plan.Details is not null)
                .Select(plan => (Signature: MainMealSignature(plan.Details!.Select(item => (item.MealType, item.FoodID))), Plan: plan))
                .Where(item => item.Signature is not null && (previousSignatures is null || !previousSignatures.Contains(item.Signature)))
                .Select(item => (item.Signature!, item.Plan))
                .OrderBy(_ => Random.Shared.Next())
                .ToList();
            if (candidates.Count == 0)
                return Fail($"Không tìm thấy thực đơn khác tuần trước cho ngày {date:dd/MM/yyyy}.");
            options.Add(candidates);
        }

        var owners = new Dictionary<string, int>(StringComparer.Ordinal);
        var selected = new MealPlanDto?[7];
        bool Assign(int day, HashSet<string> visited)
        {
            foreach (var candidate in options[day])
            {
                if (!visited.Add(candidate.Signature)) continue;
                if (!owners.TryGetValue(candidate.Signature, out var owner) || Assign(owner, visited))
                {
                    owners[candidate.Signature] = day;
                    selected[day] = candidate.Plan;
                    return true;
                }
            }
            return false;
        }

        foreach (var day in Enumerable.Range(0, 7).OrderBy(index => options[index].Count))
            if (!Assign(day, new HashSet<string>(StringComparer.Ordinal)))
                return Fail("Không đủ thực đơn khác nhau cho 7 ngày. Vui lòng thử lại hoặc bổ sung món ăn phù hợp.");

        return new MealPlanResultDto
        {
            Success = true,
            Message = "Đã tạo gợi ý cho 7 ngày.",
            Items = selected.Select(plan => plan!).ToList(),
            Warnings = warnings.ToList()
        };
    }

    public async Task<MealPlanResultDto> SaveWeeklyRecommendationsAsync(
        int userId, SaveWeeklyMealPlansRequestDto request, CancellationToken cancellationToken = default)
    {
        var dateError = ValidateWeekStart(request.WeekStart);
        if (dateError is not null) return Fail(dateError);
        if (request.Plans is null || request.Plans.Count != 7 ||
            request.Plans.Any(plan => plan is null || plan.PlanDate is null || plan.Items is null || plan.Items.Count == 0) ||
            request.Plans.Select(plan => plan.PlanDate).Distinct().Count() != 7 ||
            request.Plans.Any(plan => plan.PlanDate < request.WeekStart || plan.PlanDate > request.WeekStart.AddDays(6)))
            return Fail("Vui lòng cung cấp thực đơn đầy đủ cho 7 ngày trong tuần.");

        var plans = request.Plans.OrderBy(plan => plan.PlanDate).ToList();
        if (plans.Any(plan => plan.Items!.Any(item => item is null || item.FoodID <= 0 ||
                item.Quantity <= 0 || item.MealType is not ("Breakfast" or "Lunch" or "Dinner" or "Snack" or "Dessert"))))
            return Fail("Thực đơn có món ăn, bữa ăn hoặc số lượng không hợp lệ.");
        var signatures = plans.Select(plan =>
            MainMealSignature(plan.Items!.Select(item => (item.MealType, item.FoodID)))).ToList();
        if (signatures.Any(signature => signature is null) || signatures.Distinct(StringComparer.Ordinal).Count() != 7)
            return Fail("Bảy ngày phải có đủ bữa chính và không được trùng thực đơn.");

        await using var transaction = await _mealPlanRepository.BeginSerializableTransactionAsync(cancellationToken);
        var existing = await _mealPlanRepository.GetByUserAndDateRangeAsync(
            userId, request.WeekStart, request.WeekStart.AddDays(6), cancellationToken);
        if (existing.Count > 0) return Fail("Tuần bạn chọn đã có ngày có thực đơn. Vui lòng chọn tuần khác.");

        var previous = await GetApprovedPreviousWeekAsync(userId, request.WeekStart, cancellationToken);
        for (var i = 0; i < 7; i++)
            if (previous.TryGetValue(request.WeekStart.AddDays(i - 7), out var previousSignatures) &&
                previousSignatures.Contains(signatures[i]!))
                return Fail($"Thực đơn ngày {request.WeekStart.AddDays(i):dd/MM/yyyy} trùng với ngày đã duyệt của tuần trước.");

        var profile = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        if (profile is null) return Fail("Bạn cần hoàn thành hồ sơ sức khỏe trước khi lưu thực đơn.");
        foreach (var plan in plans)
        {
            var date = plan.PlanDate!.Value;
            var activeGoals = await _userGoalRepository.FindAsync(
                goal => goal.UserID == userId &&
                    goal.Status == "Active" &&
                    goal.StartDate <= date &&
                    (!goal.EndDate.HasValue || goal.EndDate.Value >= date),
                cancellationToken);
            var activeGoal = activeGoals.OrderByDescending(goal => goal.StartDate).FirstOrDefault();
            if (activeGoal is null)
                return Fail($"Bạn cần có mục tiêu sức khỏe đang hoạt động trong ngày {date:dd/MM/yyyy}.");
            var goal = await _goalRepository.GetByIdAsync(activeGoal.GoalID, cancellationToken);
            if (CalculateTargetCalories(profile, activeGoal, GetGoalType(goal?.GoalName ?? string.Empty)) <= 0)
                return Fail("Không thể xác định nhu cầu năng lượng từ hồ sơ sức khỏe của bạn.");
        }
        var diseases = await _healthProfileRepository.GetUserDiseasesAsync(userId, cancellationToken);
        var diseaseNames = diseases.Count > 0
            ? diseases.Select(item => item.Disease.DiseaseName).ToList()
            : SplitProfileValues(profile.DietaryConditions).Where(name => !IsNoDiseaseCondition(name)).ToList();
        if (diseaseNames.Any(name => !IsDiabetesCondition(name) && !IsCardiovascularCondition(name) && !IsGastricCondition(name)))
            return Fail("Chưa có quy tắc dinh dưỡng cho một hoặc nhiều bệnh lý đã khai báo.");
        var allergies = await _healthProfileRepository.GetUserAllergiesAsync(userId, cancellationToken);
        var allergyNames = allergies.Select(item => item.Allergy.Name)
            .Concat(SplitProfileValues(profile.AvoidedIngredients))
            .Where(name => !string.IsNullOrWhiteSpace(name) && !IsNoAllergyCondition(name))
            .Distinct(StringComparer.OrdinalIgnoreCase).ToList();
        var foods = (await _foodRepository.GetActiveForRecommendationAsync(cancellationToken))
            .ToDictionary(food => food.FoodID);
        foreach (var plan in plans)
            foreach (var item in plan.Items!)
            {
                if (!foods.TryGetValue(item.FoodID, out var food) || food.Calories <= 0 ||
                    !IsSafeForDiseases(food, diseaseNames) || ContainsUserAllergen(food, allergyNames) ||
                    (allergyNames.Count > 0 && food.FoodIngredients.Count == 0 && string.IsNullOrWhiteSpace(food.Description)))
                    return Fail("Một món không còn phù hợp với bệnh lý hoặc dị ứng. Vui lòng tạo lại gợi ý.");
            }

        var saved = new List<MealPlanDto>();
        var warnings = new HashSet<string>(StringComparer.Ordinal);
        foreach (var plan in plans)
        {
            var result = await CreateMealPlanAsync(userId, plan, cancellationToken);
            if (!result.Success || result.Data is null)
                return Fail($"Không thể lưu ngày {plan.PlanDate:dd/MM/yyyy}: {result.Message}");
            saved.Add(result.Data);
            foreach (var warning in result.Warnings ?? []) warnings.Add(warning);
        }
        await transaction.CommitAsync(cancellationToken);
        return new MealPlanResultDto
        {
            Success = true,
            Message = "Đã lưu 7 thực đơn và gửi chờ duyệt.",
            Items = saved,
            Warnings = warnings.ToList()
        };
    }

    private static string? ValidateWeekStart(DateOnly weekStart)
    {
        if (weekStart <= DateOnly.MinValue.AddDays(7) || weekStart > DateOnly.MaxValue.AddDays(-6) ||
            weekStart.DayOfWeek != DayOfWeek.Monday)
            return "Ngày bắt đầu tuần phải là thứ Hai hợp lệ.";
        var today = DateOnly.FromDateTime(DateTime.Now);
        var currentMonday = today.AddDays(-(((int)today.DayOfWeek + 6) % 7));
        return weekStart < currentMonday ? "Vui lòng chọn tuần hiện tại hoặc tuần trong tương lai." : null;
    }

    private async Task<Dictionary<DateOnly, HashSet<string>>> GetApprovedPreviousWeekAsync(
        int userId, DateOnly weekStart, CancellationToken cancellationToken)
    {
        var previous = await _mealPlanRepository.GetByUserAndDateRangeAsync(
            userId, weekStart.AddDays(-7), weekStart.AddDays(-1), cancellationToken);
        return previous
            .Where(plan => string.Equals(plan.Status, "Active", StringComparison.OrdinalIgnoreCase))
            .Select(plan => (plan.PlanDate, Signature: MainMealSignature(
                plan.MealPlanDetails.Where(IsDetailActive).Select(detail => (detail.MealType, detail.FoodID)))))
            .Where(item => item.Signature is not null)
            .GroupBy(item => item.PlanDate)
            .ToDictionary(group => group.Key, group => group.Select(item => item.Signature!).ToHashSet(StringComparer.Ordinal));
    }

    private static string? MainMealSignature(IEnumerable<(string MealType, int FoodID)> items)
    {
        var groups = items.Select(item => (Meal: NormalizeForMatching(item.MealType), item.FoodID))
            .Select(item => (Meal: item.Meal switch
            {
                "breakfast" or "bua sang" => "breakfast",
                "lunch" or "bua trua" => "lunch",
                "dinner" or "bua toi" => "dinner",
                _ => ""
            }, item.FoodID))
            .Where(item => item.Meal.Length > 0)
            .GroupBy(item => item.Meal)
            .ToDictionary(group => group.Key, group => string.Join(",", group.Select(item => item.FoodID).Distinct().OrderBy(id => id)));
        return groups.Count != 3 ? null : $"{groups["breakfast"]}|{groups["lunch"]}|{groups["dinner"]}";
    }

    private async Task<MealPlanResultDto> BuildPersonalizedMealPlanRecommendationsAsync(
        int userId,
        DateOnly planDate,
        CancellationToken cancellationToken,
        bool forWeek = false)
    {
        var healthProfile = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        if (healthProfile is null)
            return Fail("Bạn cần hoàn thành hồ sơ sức khỏe trước khi nhận gợi ý thực đơn.");

        var activeGoals = await _userGoalRepository.FindAsync(
            goal => goal.UserID == userId &&
                goal.Status == "Active" &&
                goal.StartDate <= planDate &&
                (!goal.EndDate.HasValue || goal.EndDate.Value >= planDate),
            cancellationToken);
        var activeGoal = activeGoals
            .OrderByDescending(goal => goal.StartDate)
            .FirstOrDefault();
        if (activeGoal == null)
            return Fail("Bạn cần thiết lập mục tiêu sức khỏe đang hoạt động trong ngày đã chọn.");

        var goal = await _goalRepository.GetByIdAsync(activeGoal.GoalID, cancellationToken);
        var goalName = goal?.GoalName ?? string.Empty;
        var goalType = GetGoalType(goalName);
        var targetCalories = CalculateTargetCalories(healthProfile, activeGoal, goalType);
        if (targetCalories <= 0)
            return Fail("Không thể xác định nhu cầu năng lượng từ hồ sơ sức khỏe của bạn.");

        var userDiseases = await _healthProfileRepository.GetUserDiseasesAsync(userId, cancellationToken);
        var diseaseNames = userDiseases.Count > 0
            ? userDiseases.Select(item => item.Disease.DiseaseName).ToList()
            : SplitProfileValues(healthProfile.DietaryConditions)
                .Where(name => !IsNoDiseaseCondition(name))
                .ToList();
        if (diseaseNames.Any(name =>
                !IsDiabetesCondition(name) &&
                !IsCardiovascularCondition(name) &&
                !IsGastricCondition(name)))
        {
            return Fail("Chưa có quy tắc dinh dưỡng tri thức cho một hoặc nhiều bệnh lý đã khai báo. Hãy trao đổi với chuyên gia dinh dưỡng.");
        }

        var userAllergies = await _healthProfileRepository.GetUserAllergiesAsync(userId, cancellationToken);
        var allergyNames = userAllergies
            .Select(item => item.Allergy.Name)
            .Concat(SplitProfileValues(healthProfile.AvoidedIngredients))
            .Where(name => !string.IsNullOrWhiteSpace(name) && !IsNoAllergyCondition(name))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        var foods = await _foodRepository.GetActiveForRecommendationAsync(cancellationToken);
        if (foods.Count == 0)
            return Fail("Hiện không có món ăn đang hoạt động để tạo gợi ý.");

        var healthyFoods = foods
            .Where(food => food.Calories > 0)
            .Where(food => IsSafeForDiseases(food, diseaseNames))
            .Where(food => !ContainsUserAllergen(food, allergyNames))
            .Where(food =>
                allergyNames.Count == 0 ||
                food.FoodIngredients.Count > 0 ||
                !string.IsNullOrWhiteSpace(food.Description))
            .ToList();
        if (healthyFoods.Count == 0)
        {
            return Fail(
                allergyNames.Count > 0
                    ? "Không tìm thấy món có dữ liệu nguyên liệu hoặc mô tả để kiểm tra dị ứng."
                    : "Không tìm thấy món đáp ứng các quy tắc dinh dưỡng bệnh lý đã khai báo.");
        }

        var preferences = await GetFavoritePreferencesAsync(userId, cancellationToken);

        var matchesByFood = healthyFoods.ToDictionary(
            food => food.FoodID,
            food => MatchFavoritePreferences(food, preferences));
        var hasSafePreferenceMatch = preferences.Count > 0 && healthyFoods.Any(food =>
            matchesByFood[food.FoodID].Count > 0 &&
            (IsSuitableRecommendationFood(food, "Breakfast") ||
             IsSuitableRecommendationFood(food, "Lunch") ||
             IsSuitableRecommendationFood(food, "Dinner") ||
             IsSuitableRecommendationFood(food, "Snack") ||
             IsSuitableRecommendationFood(food, "Dessert") ||
             IsSoupFood(food)));

        var macroRatios = GetKnowledgeMacroRatios(
            GetMacroRatios(activeGoal, goalType),
            diseaseNames);
        const int mainMealCandidateLimit = 6;
        var targetCaloriesPerMeal = targetCalories / 3m;

        List<Food> GetCandidates(string mealType, int limit, decimal mealTargetCalories)
        {
            var rankedCandidates = healthyFoods
                .Where(food => IsSuitableRecommendationFood(food, mealType))
                .Select(food => new
                {
                    Food = food,
                    Score = ScoreFood(
                        food,
                        mealTargetCalories,
                        mealTargetCalories * macroRatios.Protein / 4m,
                        mealTargetCalories * macroRatios.Carb / 4m,
                        mealTargetCalories * macroRatios.Fat / 9m)
                })
                .OrderBy(candidate => candidate.Score)
                .ThenBy(candidate => candidate.Food.FoodID)
                .ToList();
            var candidates = new List<Food>(Math.Min(limit, rankedCandidates.Count));
            var preferredCandidates = rankedCandidates
                .Where(candidate => matchesByFood[candidate.Food.FoodID].Count > 0)
                .ToList();
            if (preferredCandidates.Count > 0 && candidates.Count < limit)
            {
                candidates.Add(preferredCandidates[Random.Shared.Next(preferredCandidates.Count)].Food);
            }

            var explorationPool = rankedCandidates.Take(Math.Min(rankedCandidates.Count, limit * 4));
            candidates.AddRange(explorationPool
                .Where(candidate => candidates.All(selected => selected.FoodID != candidate.Food.FoodID))
                .OrderBy(_ => Random.Shared.Next())
                .Take(limit - candidates.Count)
                .Select(candidate => candidate.Food));
            return candidates;
        }

        var breakfastCandidates = GetCandidates(
            "Breakfast",
            mainMealCandidateLimit,
            targetCaloriesPerMeal);
        var lunchCandidates = GetCandidates(
            "Lunch",
            mainMealCandidateLimit,
            targetCaloriesPerMeal);
        var dinnerCandidates = GetCandidates(
            "Dinner",
            mainMealCandidateLimit,
            targetCaloriesPerMeal);
        var supplementCandidateLimit = healthyFoods.Count;
        var snackCandidates = GetCandidates(
            "Snack",
            supplementCandidateLimit,
            targetCaloriesPerMeal / 5m);
        var dessertCandidates = GetCandidates(
            "Dessert",
            supplementCandidateLimit,
            targetCaloriesPerMeal / 5m);
        var soupCandidates = GetCandidates(
            "Soup",
            supplementCandidateLimit,
            targetCaloriesPerMeal / 5m);
        if (breakfastCandidates.Count == 0)
            return Fail("Không có món ăn an toàn, phù hợp để gợi ý cho bữa sáng.");
        if (lunchCandidates.Count == 0 || dinnerCandidates.Count == 0)
            return Fail("Không có món ăn an toàn phù hợp cho bữa trưa hoặc bữa tối.");
        if (snackCandidates.Count == 0 || dessertCandidates.Count == 0)
            return Fail("Cần có món bữa phụ và món tráng miệng an toàn để tạo thực đơn theo cấu trúc đã chọn.");
        if (soupCandidates.Count == 0)
            return Fail("Không tìm thấy món canh an toàn để thêm vào bữa trưa và bữa tối.");

        var calorieFillCandidates = healthyFoods
            .Select(food => (Food: food, MealType: GetSupplementMealType(food)))
            .Where(item => item.MealType is not null)
            .Select(item => (item.Food, MealType: item.MealType!))
            .ToList();
        var rankedMenus = new List<RankedMealPlanCandidate>();
        RankedMealPlanCandidate? bestCalorieImprovingExpansion = null;
        var retainedCandidates = forWeek ? 40 : 20;
        const int expansionVariantsPerCoreMenu = 3;

        foreach (var breakfast in breakfastCandidates)
            foreach (var lunch in lunchCandidates)
                foreach (var dinner in dinnerCandidates)
                {
                    var coreFoods = new List<(Food Food, string MealType, decimal Quantity)>
            {
                (breakfast, "Breakfast", 1m),
                (lunch, "Lunch", 1m),
                (dinner, "Dinner", 1m)
            };
                    if (coreFoods.Select(item => item.Food.FoodID).Distinct().Count() != coreFoods.Count)
                        continue;
                    if (coreFoods.Count(item => IsVegetableFood(item.Food)) > 1)
                        continue;

                    var coreFoodIds = coreFoods.Select(item => item.Food.FoodID).ToHashSet();
                    var lunchSoup = soupCandidates.FirstOrDefault(food => !coreFoodIds.Contains(food.FoodID));
                    if (lunchSoup is null)
                        continue;
                    var dinnerSoup = soupCandidates.FirstOrDefault(food =>
                        !coreFoodIds.Contains(food.FoodID) &&
                        food.FoodID != lunchSoup.FoodID) ?? lunchSoup;

                    var baselineFoods = new List<(Food Food, string MealType, decimal Quantity)>(coreFoods)
            {
                (lunchSoup, "Lunch", 1m),
                (dinnerSoup, "Dinner", 1m)
            };
                    var mainMealCalories = new[] { "Lunch", "Dinner" }
                        .Select(mealType => baselineFoods
                            .Where(item => item.MealType == mealType)
                            .Sum(item => item.Food.Calories * item.Quantity))
                        .ToList();
                    var lowestMainMealCalories = mainMealCalories.Min();
                    var baselineFoodIds = baselineFoods.Select(item => item.Food.FoodID).ToHashSet();
                    var snack = snackCandidates.FirstOrDefault(food =>
                        !baselineFoodIds.Contains(food.FoodID) &&
                        food.Calories < lowestMainMealCalories);
                    if (snack is null)
                        continue;
                    baselineFoods.Add((snack, "Snack", 1m));
                    baselineFoodIds.Add(snack.FoodID);

                    var dessert = dessertCandidates.FirstOrDefault(food =>
                        !baselineFoodIds.Contains(food.FoodID) &&
                        food.Calories < lowestMainMealCalories);
                    if (dessert is null)
                        continue;
                    baselineFoods.Add((dessert, "Dessert", 1m));
                    baselineFoodIds.Add(dessert.FoodID);

                    var baselineCalories = baselineFoods.Sum(item => item.Food.Calories * item.Quantity);
                    for (var variant = 0; variant < expansionVariantsPerCoreMenu; variant++)
                    {
                        var menuItems = new List<(Food Food, string MealType, decimal Quantity)>(baselineFoods);
                        var menuCalories = menuItems.Sum(item => item.Food.Calories * item.Quantity);
                        var availableFoods = calorieFillCandidates
                            .Where(item => !baselineFoodIds.Contains(item.Food.FoodID))
                            .ToList();

                        while (menuCalories < targetCalories && availableFoods.Count > 0)
                        {
                            var remainingCalories = targetCalories - menuCalories;
                            var eligibleFoods = availableFoods
                                .Where(item => item.MealType is "Lunch" or "Dinner" or "Snack" or "Dessert")
                                .Where(item => CanAddRecommendationFood(menuItems, item.Food, item.MealType))
                                .Where(item =>
                                {
                                    if (item.MealType is not ("Snack" or "Dessert"))
                                        return true;
                                    var mealCalories = menuItems
                                        .Where(menuItem => menuItem.MealType == item.MealType)
                                        .Sum(menuItem => menuItem.Food.Calories * menuItem.Quantity);
                                    return mealCalories + 0.01m < lowestMainMealCalories;
                                })
                                .ToList();
                            if (eligibleFoods.Count == 0)
                                break;

                            var snackCount = menuItems.Count(item => item.MealType == "Snack");
                            var dessertCount = menuItems.Count(item => item.MealType == "Dessert");
                            var snackFoods = eligibleFoods
                                .Where(item => item.MealType == "Snack")
                                .ToList();
                            var dessertFoods = eligibleFoods
                                .Where(item => item.MealType == "Dessert")
                                .ToList();

                            if (snackCount < 2 && snackFoods.Count > 0)
                            {
                                eligibleFoods = snackFoods;
                            }
                            else if (dessertCount < 2 && dessertFoods.Count > 0)
                            {
                                eligibleFoods = dessertFoods;
                            }
                            else if (snackCount >= 2 && dessertCount >= 2)
                            {
                                var dinnerFoods = eligibleFoods
                                    .Where(item => item.MealType == "Dinner")
                                    .ToList();
                                eligibleFoods = dinnerFoods.Count > 0
                                    ? dinnerFoods
                                    : eligibleFoods.Where(item => item.MealType == "Lunch").ToList();
                            }
                            else
                            {
                                break;
                            }

                            var selected = eligibleFoods[Random.Shared.Next(eligibleFoods.Count)];
                            var selectedMealCalories = menuItems
                                .Where(item => item.MealType == selected.MealType)
                                .Sum(item => item.Food.Calories * item.Quantity);
                            var snackQuantityRemaining = selected.MealType == "Snack"
                                ? 2m - menuItems
                                    .Where(item => item.MealType == "Snack")
                                    .Sum(item => item.Quantity)
                                : 0m;
                            var availableCaloriesBeforeMain = lowestMainMealCalories - selectedMealCalories - 0.01m;
                            var caloriesAllowedByQuantityLimit = selected.MealType == "Snack"
                                ? selected.Food.Calories * snackQuantityRemaining
                                : selected.Food.Calories * 2m;
                            var servingCalories = Math.Min(remainingCalories, caloriesAllowedByQuantityLimit);
                            if (selected.MealType is "Snack" or "Dessert")
                                servingCalories = Math.Min(servingCalories, availableCaloriesBeforeMain);
                            if (servingCalories <= 0m)
                            {
                                availableFoods.RemoveAll(item => item.Food.FoodID == selected.Food.FoodID);
                                continue;
                            }

                            var quantity = servingCalories / selected.Food.Calories;
                            menuItems.Add((selected.Food, selected.MealType, quantity));
                            menuCalories += selected.Food.Calories * quantity;
                            availableFoods.RemoveAll(item => item.Food.FoodID == selected.Food.FoodID);
                        }

                        if (hasSafePreferenceMatch &&
                            !menuItems.Any(item => matchesByFood[item.Food.FoodID].Count > 0))
                        {
                            continue;
                        }

                        if (menuItems.Count == 0)
                            continue;

                        var proteinGrams = menuItems.Sum(item => item.Food.Protein * item.Quantity);
                        var carbGrams = menuItems.Sum(item => item.Food.Carb * item.Quantity);
                        var fatGrams = menuItems.Sum(item => item.Food.Fat * item.Quantity);
                        var goalScore = 100m * Math.Max(
                            0m,
                            1m - Math.Abs(menuCalories - targetCalories) / targetCalories);
                        var diseaseScore = CalculateDiseaseNutritionScore(
                            menuItems.Select(item => (item.Food, item.Quantity)).ToList(),
                            diseaseNames);
                        var (balanceScore, proteinPercentage, carbPercentage, fatPercentage) =
                            CalculateMacroBalanceScore(proteinGrams, carbGrams, fatGrams);
                        var favoriteScore = CalculateFavoriteScore(
                            preferences.Count > 0,
                            menuItems.Any(item => matchesByFood[item.Food.FoodID].Count > 0));
                        var totalScore = CalculateTotalMealPlanScore(goalScore, diseaseScore, balanceScore, favoriteScore);

                        var candidate = new RankedMealPlanCandidate(
                            menuItems,
                            new MealPlanScoreDto
                            {
                                TotalScore = totalScore,
                                GoalScore = goalScore,
                                DiseaseScore = diseaseScore,
                                BalanceScore = balanceScore,
                                FavoriteScore = favoriteScore,
                                MenuCalories = menuCalories,
                                TargetCalories = targetCalories,
                                ProteinPercentage = proteinPercentage,
                                CarbPercentage = carbPercentage,
                                FatPercentage = fatPercentage,
                                SafeDishCount = menuItems.Count,
                                TotalDishCount = menuItems.Count
                            });
                        var containsAddedDish = menuItems.Count > baselineFoods.Count;
                        if (containsAddedDish &&
                            Math.Abs(menuCalories - targetCalories) < Math.Abs(baselineCalories - targetCalories) &&
                            (bestCalorieImprovingExpansion is null ||
                             Math.Abs(menuCalories - targetCalories) <
                             Math.Abs(bestCalorieImprovingExpansion.Score.MenuCalories - targetCalories) ||
                             Math.Abs(menuCalories - targetCalories) ==
                             Math.Abs(bestCalorieImprovingExpansion.Score.MenuCalories - targetCalories) &&
                             CompareMealPlanCandidates(candidate, bestCalorieImprovingExpansion) < 0))
                        {
                            bestCalorieImprovingExpansion = candidate;
                        }

                        if (forWeek)
                        {
                            var signature = MainMealSignature(candidate.Items.Select(item => (item.MealType, item.Food.FoodID)));
                            var sameMenu = rankedMenus.FindIndex(item =>
                                MainMealSignature(item.Items.Select(entry => (entry.MealType, entry.Food.FoodID))) == signature);
                            if (sameMenu >= 0)
                            {
                                if (CompareMealPlanCandidates(candidate, rankedMenus[sameMenu]) >= 0)
                                    continue;
                                rankedMenus.RemoveAt(sameMenu);
                            }
                        }
                        rankedMenus.Add(candidate);
                        rankedMenus.Sort(CompareMealPlanCandidates);
                        if (rankedMenus.Count > retainedCandidates)
                            rankedMenus.RemoveAt(rankedMenus.Count - 1);
                    }
                }

        if (rankedMenus.Count == 0)
            return Fail("Không thể tạo thực đơn từ các món ăn an toàn hiện có.");

        var selectedRecommendations = new List<RankedMealPlanCandidate>(5);
        if (bestCalorieImprovingExpansion is not null)
            selectedRecommendations.Add(bestCalorieImprovingExpansion);

        selectedRecommendations.AddRange(
            rankedMenus
                .Where(candidate => !selectedRecommendations.Contains(candidate))
                .Take(5 - selectedRecommendations.Count));

        if (preferences.Count > 0)
            selectedRecommendations.Sort(CompareMealPlanCandidates);

        var topRecommendations = (forWeek ? rankedMenus : selectedRecommendations)
            .Select(candidate => new MealPlanDto
            {
                UserID = userId,
                PlanDate = planDate,
                TotalCalories = candidate.Score.MenuCalories,
                TotalProtein = candidate.Items.Sum(item => item.Food.Protein * item.Quantity),
                TotalCarb = candidate.Items.Sum(item => item.Food.Carb * item.Quantity),
                TotalFat = candidate.Items.Sum(item => item.Food.Fat * item.Quantity),
                Notes = "Đề xuất Knowledge-Based Recommendation theo mục tiêu, bệnh lý và dị ứng.",
                RecommendationScore = candidate.Score,
                Details = candidate.Items.Select(item => new MealPlanDetailDto
                {
                    FoodID = item.Food.FoodID,
                    MealType = item.MealType,
                    Quantity = item.Quantity,
                    Calories = item.Food.Calories * item.Quantity,
                    Protein = item.Food.Protein * item.Quantity,
                    Carb = item.Food.Carb * item.Quantity,
                    Fat = item.Food.Fat * item.Quantity,
                    FoodName = item.Food.FoodName,
                    FoodImage = item.Food.Image
                }).ToList()
            })
            .ToList();

        var recommendationWarnings = new List<string>();
        if (allergyNames.Count > 0)
        {
            recommendationWarnings.Add(
                "Đã loại món chứa từ khóa dị ứng trong tên món, mô tả hoặc danh sách nguyên liệu. Thông tin thành phần trong hệ thống có thể chưa đầy đủ; vui lòng kiểm tra nhãn thực phẩm.");
        }
        if (preferences.Count > 0 && !hasSafePreferenceMatch)
        {
            recommendationWarnings.Add(
                "Không tìm thấy món an toàn phù hợp với sở thích đã lưu; các món được gợi ý vẫn ưu tiên mục tiêu dinh dưỡng và bệnh lý.");
        }

        return new MealPlanResultDto
        {
            Success = true,
            Message = $"Đã xếp hạng {topRecommendations.Count} thực đơn với một món cho bữa sáng, bữa phụ, bữa trưa, bữa tối và tráng miệng, kèm canh cho bữa trưa và bữa tối. Nếu cần bổ sung kcal, hệ thống ưu tiên đủ 2 món ở bữa phụ và tráng miệng, sau đó thêm bữa tối rồi bữa trưa; mỗi món tối đa 2 khẩu phần.",
            Items = topRecommendations,
            Warnings = recommendationWarnings
        };
    }

    public async Task<MealPlanResultDto> UpdateMealPlanAsync(int mealPlanId, UpdateMealPlanRequestDto request, CancellationToken cancellationToken = default)
    {
        var mp = await _mealPlanRepository.GetByIdAsync(mealPlanId, cancellationToken);
        if (mp == null) return Fail("Meal plan not found.");
        if (!CanUserEdit(mp)) return Fail("Thực đơn đang chờ duyệt hoặc đã bị từ chối nên không thể chỉnh sửa.");
        if (request.Notes != null) mp.Notes = request.Notes;
        ResubmitForApproval(mp);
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
        var mp = await _mealPlanRepository.GetWithDetailsAsync(mealPlanId, cancellationToken);
        if (mp == null) return Fail("Meal plan not found.");
        if (!CanUserEdit(mp)) return Fail("Thực đơn đang chờ duyệt hoặc đã bị từ chối nên không thể chỉnh sửa.");
        var food = await _foodRepository.GetWithCategoryAsync(request.FoodID, cancellationToken);
        if (food == null || !food.IsActive) return Fail("Food not found or no longer available.");
        var restriction = GetMealTypeRestriction(food, request.MealType);
        if (restriction != null) return Fail(restriction);
        var compositionItems = new List<(CreateMealPlanItemDto Item, Food Food)>();
        foreach (var existingDetail in mp.MealPlanDetails.Where(IsDetailActive))
        {
            var existingFood = await _foodRepository.GetWithCategoryAsync(
                existingDetail.FoodID,
                cancellationToken);
            if (existingFood is null)
                return Fail($"Không tìm thấy món ăn #{existingDetail.FoodID} trong thực đơn.");
            compositionItems.Add((new CreateMealPlanItemDto
            {
                FoodID = existingDetail.FoodID,
                MealType = existingDetail.MealType,
                Quantity = existingDetail.Quantity
            }, existingFood));
        }
        compositionItems.Add((new CreateMealPlanItemDto
        {
            FoodID = request.FoodID,
            MealType = request.MealType,
            Quantity = request.Quantity
        }, food));
        var compositionError = ValidateMealPlanComposition(MergeDuplicateItems(compositionItems));
        if (compositionError is not null)
            return Fail(compositionError);

        var warnings = await BuildFoodWarningsAsync(
            mp.UserID,
            food.FoodID,
            food.Carb * request.Quantity,
            food.Fat * request.Quantity,
            cancellationToken);

        var duplicate = mp.MealPlanDetails.FirstOrDefault(detail =>
            detail.FoodID == request.FoodID &&
            NormalizeForMatching(detail.MealType) == NormalizeForMatching(request.MealType));
        if (duplicate is not null)
        {
            duplicate.Quantity += request.Quantity;
            _detailRepository.Update(duplicate);
        }
        else
        {
            var detail = new MealPlanDetail
            {
                MealPlanID = mealPlanId,
                FoodID = request.FoodID,
                MealType = request.MealType,
                Quantity = request.Quantity
            };
            await _detailRepository.AddAsync(detail, cancellationToken);
        }

        ResubmitForApproval(mp);
        await _mealPlanRepository.SaveChangesAsync(cancellationToken);
        await RecalculateTotalsAsync(mp, cancellationToken);

        var result = Success("Food added to plan.", MapToDto(mp));
        result.Warnings = warnings;
        return result;
    }

    public async Task<MealPlanResultDto> RemoveFoodFromPlanAsync(int mealPlanDetailId, CancellationToken cancellationToken = default)
    {
        var detail = await _detailRepository.GetByIdAsync(mealPlanDetailId, cancellationToken);
        if (detail == null) return Fail("Meal plan item not found.");
        var mp = await _mealPlanRepository.GetByIdAsync(detail.MealPlanID, cancellationToken);
        if (mp is null) return Fail("Meal plan not found.");
        if (IsRecommendedMealPlan(mp))
            return Fail("Không thể xóa từng món trong thực đơn được tạo từ gợi ý ngày hoặc tuần.");
        if (!CanUserEdit(mp)) return Fail("Thực đơn đang chờ duyệt hoặc đã bị từ chối nên không thể chỉnh sửa.");
        _detailRepository.Remove(detail);
        ResubmitForApproval(mp);
        await _mealPlanRepository.SaveChangesAsync(cancellationToken);
        await RecalculateTotalsAsync(mp, cancellationToken);
        return new MealPlanResultDto { Success = true, Message = "Item removed." };
    }

    public async Task<MealPlanResultDto> UpdateFoodInPlanAsync(int mealPlanDetailId, UpdateMealPlanItemRequestDto request, CancellationToken cancellationToken = default)
    {
        var detail = await _detailRepository.GetByIdAsync(mealPlanDetailId, cancellationToken);
        if (detail == null) return Fail("Meal plan item not found.");
        var mp = await _mealPlanRepository.GetByIdAsync(detail.MealPlanID, cancellationToken);
        if (mp is null) return Fail("Meal plan not found.");
        if (!CanUserEdit(mp)) return Fail("Thực đơn đang chờ duyệt hoặc đã bị từ chối nên không thể chỉnh sửa.");
        if (request.Quantity.HasValue) detail.Quantity = request.Quantity.Value;
        ResubmitForApproval(mp);
        _detailRepository.Update(detail);
        await _mealPlanRepository.SaveChangesAsync(cancellationToken);
        await RecalculateTotalsAsync(mp, cancellationToken);
        return Success("Item updated.", MapToDto(mp));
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

    private static bool IsDetailActive(MealPlanDetail detail) => detail.Food?.IsActive != false;

    private MealPlanDto MapToDto(MealPlan mp)
    {
        var activeDetails = mp.MealPlanDetails?.Where(IsDetailActive).ToList();
        var hasHiddenFoods = activeDetails is not null && activeDetails.Count != mp.MealPlanDetails!.Count;
        return new MealPlanDto
        {
            MealPlanID = mp.MealPlanID,
            UserID = mp.UserID,
            PlanDate = mp.PlanDate,
            TotalCalories = hasHiddenFoods ? activeDetails!.Sum(d => (d.Food?.Calories ?? 0m) * d.Quantity) : mp.TotalCalories,
            TotalProtein = hasHiddenFoods ? activeDetails!.Sum(d => (d.Food?.Protein ?? 0m) * d.Quantity) : mp.TotalProtein,
            TotalCarb = hasHiddenFoods ? activeDetails!.Sum(d => (d.Food?.Carb ?? 0m) * d.Quantity) : mp.TotalCarb,
            TotalFat = hasHiddenFoods ? activeDetails!.Sum(d => (d.Food?.Fat ?? 0m) * d.Quantity) : mp.TotalFat,
            Notes = mp.Notes,
            Status = mp.Status,
            RejectionReason = mp.RejectionReason,
            Details = activeDetails?.Select(d => new MealPlanDetailDto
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
                FoodName = d.Food?.FoodName,
                FoodImage = d.Food?.Image
            }).ToList()
        };
    }

    private static bool CanUserEdit(MealPlan mealPlan) =>
        !string.Equals(mealPlan.Status, "Pending", StringComparison.OrdinalIgnoreCase) &&
        !string.Equals(mealPlan.Status, "Rejected", StringComparison.OrdinalIgnoreCase);

    private static bool IsRecommendedMealPlan(MealPlan mealPlan)
    {
        var notes = mealPlan.Notes?.Trim();
        return notes?.StartsWith(
                   "Thực đơn Knowledge-Based Recommendation",
                   StringComparison.OrdinalIgnoreCase) == true ||
               string.Equals(notes, "Thực đơn gợi ý theo tuần.", StringComparison.OrdinalIgnoreCase);
    }

    private static void ResubmitForApproval(MealPlan mealPlan)
    {
        mealPlan.Status = "Pending";
        mealPlan.RejectionReason = null;
        mealPlan.UpdatedAt = DateTime.UtcNow;
    }

    private async Task<IReadOnlyList<string>> BuildFoodWarningsAsync(
        int userId,
        int foodId,
        decimal carbs,
        decimal fat,
        CancellationToken cancellationToken)
    {
        var profile = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        var userDiseases = await _healthProfileRepository.GetUserDiseasesAsync(userId, cancellationToken);
        var userAllergies = await _healthProfileRepository.GetUserAllergiesAsync(userId, cancellationToken);
        if (profile is null && userDiseases.Count == 0 && userAllergies.Count == 0)
            return [];

        var warnings = new List<string>();
        var diseaseNames = userDiseases.Count > 0
            ? userDiseases.Select(item => item.Disease.DiseaseName).ToList()
            : SplitProfileValues(profile?.DietaryConditions)
                .Where(name => !IsNoDiseaseCondition(name))
                .ToList();
        var hasDiabetes = diseaseNames.Any(IsDiabetesCondition);
        var hasCardiovascularDisease = diseaseNames.Any(IsCardiovascularCondition);
        var avoidedIngredients = SplitProfileValues(profile?.AvoidedIngredients)
            .Concat(userAllergies.Select(item => item.Allergy.Name))
            .Where(name => !IsNoAllergyCondition(name))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
        List<string> ingredients = [];
        List<string> foodSignals = [];
        if (avoidedIngredients.Count > 0 ||
            hasDiabetes ||
            hasCardiovascularDisease ||
            diseaseNames.Any(IsGastricCondition))
        {
            var food = await _foodRepository.GetWithIngredientsAsync(foodId, cancellationToken);
            ingredients = food?.FoodIngredients
                .Select(item => item.Ingredient.IngredientName)
                .Where(name => !string.IsNullOrWhiteSpace(name))
                .ToList() ?? [];
            foodSignals = new[] { food?.FoodName }
                .Concat(ingredients)
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value!)
                .ToList();
        }

        if (avoidedIngredients.Count > 0)
        {
            var matchedIngredients = ingredients
                .Where(ingredient => avoidedIngredients
                    .SelectMany(GetAllergenKeywords)
                    .Any(allergen => ContainsAllergenTerm(ingredient, allergen)))
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList();

            if (matchedIngredients.Count > 0)
            {
                warnings.Add(
                    $"Món ăn có thành phần {string.Join(", ", matchedIngredients)} nằm trong danh sách bạn cần tránh.");
            }
        }

        warnings.AddRange(BuildDiseaseWarnings(diseaseNames, foodSignals, carbs, fat));
        return warnings;
    }

    private static List<string> BuildDiseaseWarnings(
        IEnumerable<string> diseaseNames,
        IEnumerable<string> foodSignals,
        decimal carbs,
        decimal fat)
    {
        var warnings = new List<string>();
        if (diseaseNames.Any(IsDiabetesCondition))
        {
            var matches = FindFoodKeywordMatches(foodSignals, DiabetesFoodKeywords);
            if (matches.Count > 0)
            {
                warnings.Add(
                    $"Món ăn có tên hoặc thành phần ({string.Join(", ", matches)}) thường gặp ở thực phẩm nhiều đường/tinh bột tinh chế. Người bị tiểu đường nên kiểm tra khẩu phần và lượng carbohydrate; cảnh báo chỉ mang tính tham khảo.");
            }
            if (carbs >= 30m)
            {
                warnings.Add(
                    $"Món ăn có {carbs:0.#} g carbohydrate theo dữ liệu hiện có. Nếu bạn bị tiểu đường, hãy kiểm tra khẩu phần và lời khuyên từ chuyên gia.");
            }
        }

        if (diseaseNames.Any(IsCardiovascularCondition))
        {
            var matches = FindFoodKeywordMatches(foodSignals, CardiovascularFoodKeywords);
            if (matches.Count > 0)
            {
                warnings.Add(
                    $"Món ăn có tên hoặc thành phần ({string.Join(", ", matches)}) thuộc nhóm thường nhiều muối, chất béo bão hòa hoặc đã qua chế biến. Người có bệnh tim mạch nên cân nhắc khẩu phần; cảnh báo chỉ mang tính tham khảo.");
            }
            if (fat >= 20m)
            {
                warnings.Add(
                    $"Món ăn có {fat:0.#} g chất béo theo dữ liệu hiện có. Nếu bạn có bệnh tim mạch, hãy kiểm tra khẩu phần; hệ thống chưa có dữ liệu natri và chất béo bão hòa.");
            }
        }

        if (diseaseNames.Any(IsGastricCondition))
        {
            var matches = FindFoodKeywordMatches(foodSignals, GastricIrritantKeywords);
            if (matches.Count > 0)
            {
                warnings.Add(
                    $"Món ăn có tên hoặc thành phần ({string.Join(", ", matches)}) thuộc nhóm có thể kích thích dạ dày. Người bị viêm loét dạ dày nên cân nhắc và hỏi ý kiến chuyên gia y tế.");
            }
        }

        return warnings;
    }

    private static bool IsDiabetesCondition(string value)
    {
        var normalized = NormalizeForMatching(value);
        return normalized.Contains("diabetes", StringComparison.Ordinal) ||
            normalized.Contains("tieu duong", StringComparison.Ordinal) ||
            normalized.Contains("dai thao duong", StringComparison.Ordinal);
    }

    private static bool IsCardiovascularCondition(string value)
    {
        var normalized = NormalizeForMatching(value);
        return normalized.Contains("cardiovascular", StringComparison.Ordinal) ||
            normalized.Contains("tim mach", StringComparison.Ordinal);
    }

    private static bool IsGastricCondition(string value)
    {
        var normalized = NormalizeForMatching(value);
        return normalized.Contains("da day", StringComparison.Ordinal) ||
            normalized.Contains("ta trang", StringComparison.Ordinal) ||
            normalized.Contains("gastric", StringComparison.Ordinal) ||
            normalized.Contains("stomach", StringComparison.Ordinal) ||
            normalized.Contains("peptic ulcer", StringComparison.Ordinal);
    }

    private static bool IsNoDiseaseCondition(string value)
    {
        var normalized = NormalizeForMatching(value);
        return normalized == "none" ||
            normalized == "khong co" ||
            normalized == "khong co benh ly" ||
            normalized == "no disease" ||
            normalized == "no condition";
    }

    private static bool IsNoAllergyCondition(string value)
    {
        var normalized = NormalizeForMatching(value);
        return IsNoDiseaseCondition(value) ||
            normalized == "khong co di ung" ||
            normalized == "no allergy";
    }

    private static decimal CalculateTargetCalories(
        HealthProfile healthProfile,
        UserGoal activeGoal,
        MealGoalType goalType)
    {
        var calculatedBmr = CalculateBmr(
            healthProfile.Weight,
            healthProfile.Height,
            healthProfile.Age,
            healthProfile.Gender);
        var baselineCalories = healthProfile.TDEE ??
            calculatedBmr * ActivityMultiplier(healthProfile.ActivityLevel);
        var targetCalories = activeGoal.TargetCalories.GetValueOrDefault();

        if (targetCalories > 0)
            return targetCalories;

        return goalType switch
        {
            MealGoalType.WeightLoss => Math.Max(
                healthProfile.BMR ?? calculatedBmr,
                baselineCalories * 0.85m),
            MealGoalType.WeightGain => baselineCalories * 1.1m,
            _ => baselineCalories
        };
    }

    private static List<string> FindFoodKeywordMatches(
        IEnumerable<string> foodSignals,
        IEnumerable<string> keywords)
    {
        return foodSignals
            .Where(signal => keywords.Any(keyword => ContainsFoodTerm(signal, keyword)))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
    }

    private static List<string> SplitProfileValues(string? value)
    {
        return string.IsNullOrWhiteSpace(value)
            ? []
            : value.Split(new[] { '\r', '\n', ',', ';' }, StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).ToList();
    }

    private static string NormalizeForMatching(string value)
    {
        return RemoveDiacritics(value)
            .Replace('đ', 'd')
            .Replace('Đ', 'D')
            .Trim()
            .ToLowerInvariant();
    }

    private static string? GetMealTypeRestriction(Food food, string mealType)
    {
        if (string.IsNullOrWhiteSpace(mealType))
            return "Vui lòng chọn bữa ăn trước khi thêm món.";

        var category = NormalizeForMatching(food.FoodCategory?.CategoryName ?? string.Empty);
        var target = NormalizeForMatching(mealType);
        var isSnack = category.Contains("bua phu") ||
            category.Contains("snack") ||
            category.Contains("an vat");
        var isNutritionDrink =
            (category.Contains("do uong") ||
             category.Contains("thuc uong") ||
             category.Contains("nuoc uong") ||
             category.Contains("drink") ||
             category.Contains("beverage")) &&
            (category.Contains("dinh duong") ||
             category.Contains("nutrition"));
        var isSoup = IsSoupFood(food);
        var isDessert = category.Contains("trang mieng") || category.Contains("dessert");

        if (isSoup && target is not ("lunch" or "dinner"))
        {
            return "Món canh chỉ có thể thêm vào bữa trưa hoặc bữa tối.";
        }

        if ((isSnack || isNutritionDrink) &&
            (target.Contains("breakfast") || target.Contains("bua sang") ||
             target.Contains("lunch") || target.Contains("bua trua") ||
             target.Contains("dinner") || target.Contains("bua toi") ||
             target.Contains("soup") || target.Contains("canh")))
        {
            return "Không thể thêm món bữa phụ hoặc đồ uống dinh dưỡng vào bữa sáng, bữa trưa hoặc bữa tối.";
        }

        if (target is "soup" or "canh")
        {
            return "Món canh phải được thêm vào bữa trưa hoặc bữa tối.";
        }

        if ((target.Contains("dessert") || target.Contains("trang mieng")) && !isDessert)
        {
            return "Chỉ món thuộc danh mục món tráng miệng mới có thể thêm vào món tráng miệng.";
        }

        return null;
    }

    private static bool IsSuitableRecommendationFood(Food food, string mealType)
    {
        var category = NormalizeForMatching(food.FoodCategory?.CategoryName ?? string.Empty);
        var isBreakfast = category.Contains("bua sang") || category.Contains("breakfast");
        var isSnack = category.Contains("bua phu") ||
            category.Contains("snack") ||
            category.Contains("an vat");
        var isFruit = IsFruitFood(food);
        var isNutritionDrink =
            (category.Contains("do uong") ||
             category.Contains("thuc uong") ||
             category.Contains("nuoc uong") ||
             category.Contains("drink") ||
             category.Contains("beverage")) &&
            (category.Contains("dinh duong") || category.Contains("nutrition"));
        var isSoup = IsSoupFood(food);
        var isDessert = category.Contains("trang mieng") || category.Contains("dessert");

        return mealType switch
        {
            "Breakfast" => !isSnack && !isNutritionDrink && !isSoup && !isDessert,
            "Lunch" or "Dinner" => !isBreakfast && !isSnack && !isNutritionDrink && !isSoup && !isDessert,
            "Soup" => isSoup,
            "Dessert" => isDessert,
            "Snack" => isSnack || isNutritionDrink || isFruit,
            _ => false
        };
    }

    private static bool IsFruitFood(Food food)
    {
        var category = NormalizeForMatching(food.FoodCategory?.CategoryName ?? string.Empty);
        return category.Contains("hoa qua") ||
            category.Contains("trai cay") ||
            category.Contains("fruit") ||
            FruitFoodKeywords.Any(keyword =>
                ContainsFoodTerm(NormalizeForMatching(food.FoodName), keyword));
    }

    private static bool IsSoupFood(Food food)
    {
        var category = NormalizeForMatching(food.FoodCategory?.CategoryName ?? string.Empty);
        var name = NormalizeForMatching(food.FoodName);
        return category.Contains("canh") || category.Contains("soup") ||
            name.Contains("canh") || name.Contains("soup");
    }

    private static bool IsVegetableFood(Food food)
    {
        var category = NormalizeForMatching(food.FoodCategory?.CategoryName ?? string.Empty);
        var name = NormalizeForMatching(food.FoodName);
        return category.Contains("rau") || category.Contains("vegetable") ||
            name.Contains("rau") || name.Contains("vegetable");
    }

    private static bool IsRainbowVegetable(Food food) =>
        NormalizeForMatching(food.FoodName).Contains("rau cu ngu sac");

    private static bool IsNutritionDrinkFood(Food food)
    {
        var category = NormalizeForMatching(food.FoodCategory?.CategoryName ?? string.Empty);
        return (category.Contains("do uong") ||
                category.Contains("thuc uong") ||
                category.Contains("nuoc uong") ||
                category.Contains("drink") ||
                category.Contains("beverage")) &&
            (category.Contains("dinh duong") || category.Contains("nutrition"));
    }

    private static string? GetSupplementMealType(Food food)
    {
        var category = NormalizeForMatching(food.FoodCategory?.CategoryName ?? string.Empty);
        if (IsSoupFood(food))
            return "Lunch";
        if (category.Contains("bua toi") || category.Contains("dinner"))
            return "Dinner";
        if (category.Contains("bua trua") || category.Contains("lunch"))
            return "Lunch";
        if (IsSuitableRecommendationFood(food, "Dessert"))
            return "Dessert";
        if (IsSuitableRecommendationFood(food, "Snack"))
            return "Snack";
        if (IsSuitableRecommendationFood(food, "Lunch") ||
            IsSuitableRecommendationFood(food, "Dinner"))
        {
            return Random.Shared.Next(2) == 0 ? "Lunch" : "Dinner";
        }

        return null;
    }

    private static bool CanAddRecommendationFood(
        IReadOnlyCollection<(Food Food, string MealType, decimal Quantity)> menuItems,
        Food food,
        string mealType)
    {
        if (menuItems.Any(item => item.Food.FoodID == food.FoodID))
            return false;
        if (IsSoupFood(food))
        {
            if (mealType is not ("Lunch" or "Dinner") ||
                menuItems.Any(item =>
                    item.MealType == mealType &&
                    IsSoupFood(item.Food) &&
                    item.Quantity >= 1m))
                return false;
        }
        if (IsVegetableFood(food) && menuItems.Any(item => IsVegetableFood(item.Food)))
            return false;
        if (mealType == "Snack")
        {
            var snackItems = menuItems.Where(item => item.MealType == "Snack").ToList();
            if (snackItems.Count >= 2 || snackItems.Sum(item => item.Quantity) >= 2m)
                return false;
            return IsFruitFood(food) || IsNutritionDrinkFood(food);
        }
        if (mealType == "Dessert" &&
            menuItems.Count(item => item.MealType == "Dessert") >= 2)
            return false;

        return true;
    }

    private static List<(CreateMealPlanItemDto Item, Food Food)> MergeDuplicateItems(
        IEnumerable<(CreateMealPlanItemDto Item, Food Food)> items)
    {
        var merged = new List<(CreateMealPlanItemDto Item, Food Food)>();
        foreach (var group in items.GroupBy(item => (
                     item.Item.FoodID,
                     MealType: NormalizeForMatching(item.Item.MealType))))
        {
            var first = group.First();
            first.Item.Quantity = group.Sum(item => item.Item.Quantity);
            merged.Add(first);
        }

        return merged;
    }

    private static string? ValidateMealPlanComposition(
        IReadOnlyCollection<(CreateMealPlanItemDto Item, Food Food)> items)
    {
        if (items.Any(item => item.Item.Quantity <= 0))
            return "Số lượng món ăn phải lớn hơn 0.";

        if (items.Any(item =>
                IsSoupFood(item.Food) &&
                (NormalizeForMatching(item.Item.MealType) is not ("lunch" or "dinner") ||
                 item.Item.Quantity > 1m)))
            return "Món canh chỉ được thêm vào bữa trưa hoặc bữa tối với số lượng tối đa là 1.";

        if (items.Where(item => IsSoupFood(item.Food))
                .GroupBy(item => NormalizeForMatching(item.Item.MealType))
                .Any(group => group.Count() > 1))
            return "Mỗi bữa trưa hoặc tối chỉ được có tối đa một món canh.";

        if (items.Any(item =>
                NormalizeForMatching(item.Item.MealType) is "dinner" or "bua toi" &&
                IsRainbowVegetable(item.Food) &&
                item.Item.Quantity > 2m))
            return "Món rau củ ngũ sắc ở bữa tối chỉ được có số lượng tối đa là 2.";

        var snackItems = items
            .Where(item => NormalizeForMatching(item.Item.MealType) is "snack" or "bua phu")
            .ToList();
        if (snackItems.Sum(item => item.Item.Quantity) > 2m)
            return "Bữa phụ chỉ được có tổng số lượng tối đa là 2 món.";

        var supplementMealTypes = new[]
        {
            new[] { "snack", "bua phu" },
            new[] { "dessert", "trang mieng" }
        };
        foreach (var supplementTypes in supplementMealTypes)
        {
            var supplementItems = items
                .Where(item => supplementTypes.Contains(NormalizeForMatching(item.Item.MealType)))
                .ToList();
            if (supplementItems.Count == 0)
                continue;
            var supplementCalories = supplementItems.Sum(item => item.Food.Calories * item.Item.Quantity);

            var mainMealTypes = new[]
            {
                new[] { "lunch", "bua trua" },
                new[] { "dinner", "bua toi" }
            };
            foreach (var mainMealAliases in mainMealTypes)
            {
                var mainMealCalories = items
                    .Where(item => mainMealAliases.Contains(NormalizeForMatching(item.Item.MealType)))
                    .Sum(item => item.Food.Calories * item.Item.Quantity);
                if (mainMealCalories <= supplementCalories)
                    return "Tổng kcal của bữa phụ và tráng miệng phải thấp hơn từng bữa trưa và bữa tối.";
            }
        }

        return null;
    }

    private static int CompareMealPlanCandidates(
        RankedMealPlanCandidate left,
        RankedMealPlanCandidate right)
    {
        var scoreComparison = right.Score.TotalScore.CompareTo(left.Score.TotalScore);
        if (scoreComparison != 0)
            return scoreComparison;

        var leftCalorieDifference = Math.Abs(left.Score.MenuCalories - left.Score.TargetCalories);
        var rightCalorieDifference = Math.Abs(right.Score.MenuCalories - right.Score.TargetCalories);
        return leftCalorieDifference.CompareTo(rightCalorieDifference);
    }

    private static string GetMealTypeLabel(string mealType) => mealType switch
    {
        "Breakfast" => "bữa sáng",
        "Lunch" => "bữa trưa",
        "Dinner" => "bữa tối",
        _ => mealType
    };

    private static MealPlanResultDto Fail(string message) => new() { Success = false, Message = message };

    private static MealPlanResultDto Success(string message, MealPlanDto? data = null) => new() { Success = true, Message = message, Data = data };

    private static decimal ScoreFood(
        Food food,
        decimal targetCalories,
        decimal targetProtein,
        decimal targetCarb,
        decimal targetFat)
    {
        return RelativeDifference(food.Calories, targetCalories) * 0.55m
            + RelativeDifference(food.Protein, targetProtein) * 0.2m
            + RelativeDifference(food.Carb, targetCarb) * 0.15m
            + RelativeDifference(food.Fat, targetFat) * 0.1m;
    }

    private async Task<HashSet<string>> GetFavoritePreferencesAsync(int userId, CancellationToken cancellationToken)
    {
        return (await _favoriteFoodRepository.FindAsync(
            item => item.UserID == userId && item.NormalizedPreferenceName != null, cancellationToken))
            .Select(item => item.NormalizedPreferenceName!)
            .ToHashSet(StringComparer.Ordinal);
    }

    private static HashSet<string> MatchFavoritePreferences(Food food, HashSet<string> preferences)
    {
        var foodName = FavoritePreferenceService.Normalize(food.FoodName);
        var ingredientNames = food.FoodIngredients
            .Select(item => item.Ingredient.IngredientName)
            .Select(FavoritePreferenceService.Normalize)
            .ToList();

        return preferences
            .Where(preference => foodName == preference ||
                ingredientNames.Any(name => name.Contains(preference, StringComparison.Ordinal)))
            .ToHashSet(StringComparer.Ordinal);
    }

    private static bool IsSafeForDiseases(Food food, IReadOnlyCollection<string> diseaseNames)
    {
        var foodSignals = GetFoodSignals(food);
        foreach (var disease in diseaseNames)
        {
            if (IsDiabetesCondition(disease) &&
                ContainsAnyFoodTerm(foodSignals, DiabetesFoodKeywords))
                return false;

            if (IsCardiovascularCondition(disease) &&
                ContainsAnyFoodTerm(foodSignals, CardiovascularFoodKeywords))
                return false;

            if (IsGastricCondition(disease) &&
                ContainsAnyFoodTerm(foodSignals, GastricIrritantKeywords))
                return false;
        }

        return true;
    }

    private static bool ContainsUserAllergen(Food food, IReadOnlyCollection<string> allergyNames)
    {
        var foodSignals = GetFoodSignals(food);
        return allergyNames
            .SelectMany(GetAllergenKeywords)
            .Distinct(StringComparer.Ordinal)
            .Any(allergen => foodSignals.Any(signal => ContainsAllergenTerm(signal, allergen)));
    }

    private static List<string> GetFoodSignals(Food food)
    {
        return new[] { food.FoodName, food.Description }
            .Concat(food.FoodIngredients.Select(item => item.Ingredient?.IngredientName))
            .Where(value => !string.IsNullOrWhiteSpace(value))
            .Select(value => value!)
            .ToList();
    }

    private static IEnumerable<string> GetAllergenKeywords(string allergyName)
    {
        var normalized = NormalizeForMatching(allergyName);
        if (ContainsFoodTerm(normalized, "peanut") ||
            ContainsFoodTerm(normalized, "groundnut") ||
            ContainsFoodTerm(normalized, "lạc") ||
            ContainsFoodTerm(normalized, "đậu phộng"))
            return ["lac", "dau phong", "peanut"];
        if (ContainsFoodTerm(normalized, "shellfish") ||
            ContainsFoodTerm(normalized, "seafood") ||
            ContainsFoodTerm(normalized, "hải sản") ||
            ContainsFoodTerm(normalized, "tôm") ||
            ContainsFoodTerm(normalized, "cua"))
            return ["cá", "tom", "tep", "cua", "ghe", "oc", "so", "hau", "muc", "bach tuoc", "fish", "shrimp", "crab", "shellfish"];
        if (ContainsFoodTerm(normalized, "fish") || ContainsAllergenTerm(allergyName, "cá"))
            return ["cá", "fish", "salmon", "tuna"];
        if (ContainsFoodTerm(normalized, "egg") || ContainsFoodTerm(normalized, "trứng"))
            return ["trung", "egg", "mayonnaise"];
        if (ContainsFoodTerm(normalized, "milk") ||
            ContainsFoodTerm(normalized, "dairy") ||
            ContainsFoodTerm(normalized, "sữa"))
            return ["sua", "pho mai", "bo sua", "kem sua", "milk", "cheese", "whey"];
        if (ContainsFoodTerm(normalized, "soy") || ContainsFoodTerm(normalized, "đậu nành"))
            return ["dau nanh", "tuong", "dau phu", "tofu", "soy"];
        if (ContainsFoodTerm(normalized, "wheat") ||
            ContainsFoodTerm(normalized, "gluten") ||
            ContainsFoodTerm(normalized, "lúa mì"))
            return ["lua mi", "bot mi", "mi", "banh mi", "wheat", "gluten"];
        if (ContainsFoodTerm(normalized, "nut") ||
            ContainsFoodTerm(normalized, "nuts") ||
            ContainsFoodTerm(normalized, "hạt") ||
            ContainsFoodTerm(normalized, "almond"))
            return ["hanh nhan", "hat dieu", "oc cho", "hat de", "mac ca", "pistachio", "almond", "cashew", "walnut", "nut"];
        if (ContainsFoodTerm(normalized, "sesame") || ContainsFoodTerm(normalized, "vừng"))
            return ["me", "vung", "sesame"];

        return [allergyName];
    }

    private static bool ContainsAllergenTerm(string text, string term)
    {
        if (term != "cá")
            return ContainsFoodTerm(text, term);

        return text.Normalize(NormalizationForm.FormC)
            .ToLowerInvariant()
            .Split([' ', '\t', '\r', '\n', '-', '_', '/', ',', '.', '(', ')', '[', ']', ':', ';'],
                StringSplitOptions.RemoveEmptyEntries)
            .Any(word => word is "cá" or "ca");
    }

    private static bool ContainsFoodTerm(string text, string term)
    {
        static string ToWords(string value)
        {
            var normalized = NormalizeForMatching(value);
            return string.Join(
                " ",
                normalized.Split(' ', StringSplitOptions.RemoveEmptyEntries)
                    .SelectMany(word => word.Split(
                        ['-', '_', '/', ',', '.', '(', ')', '[', ']', ':', ';'],
                        StringSplitOptions.RemoveEmptyEntries)));
        }

        var normalizedText = ToWords(text);
        var normalizedTerm = ToWords(term);
        return normalizedText.Length > 0 &&
            normalizedTerm.Length > 0 &&
            $" {normalizedText} ".Contains($" {normalizedTerm} ", StringComparison.Ordinal);
    }

    private static bool ContainsAnyFoodTerm(IEnumerable<string> foodSignals, IEnumerable<string> terms)
    {
        return foodSignals.Any(signal => terms.Any(term => ContainsFoodTerm(signal, term)));
    }

    private static (decimal Protein, decimal Carb, decimal Fat) GetKnowledgeMacroRatios(
        (decimal Protein, decimal Carb, decimal Fat) goalRatios,
        IReadOnlyCollection<string> diseaseNames)
    {
        var diseaseRatios = new List<(decimal Protein, decimal Carb, decimal Fat)>();
        if (diseaseNames.Any(IsCardiovascularCondition))
            diseaseRatios.Add((0.25m, 0.575m, 0.175m));
        if (diseaseNames.Any(IsDiabetesCondition))
            diseaseRatios.Add((0.20m, 0.55m, 0.25m));
        if (diseaseRatios.Count == 0)
            return goalRatios;

        var diseaseTarget = (
            Protein: diseaseRatios.Average(ratio => ratio.Protein),
            Carb: diseaseRatios.Average(ratio => ratio.Carb),
            Fat: diseaseRatios.Average(ratio => ratio.Fat));
        return (
            Protein: diseaseTarget.Protein * 0.75m + goalRatios.Protein * 0.25m,
            Carb: diseaseTarget.Carb * 0.75m + goalRatios.Carb * 0.25m,
            Fat: diseaseTarget.Fat * 0.75m + goalRatios.Fat * 0.25m);
    }

    private static decimal CalculateDiseaseNutritionScore(
        IReadOnlyCollection<(Food Food, decimal Quantity)> foodItems,
        IReadOnlyCollection<string> diseaseNames)
    {
        var targetRatios = new List<(decimal Protein, decimal Carb, decimal Fat)>();
        if (diseaseNames.Any(IsCardiovascularCondition))
            targetRatios.Add((0.25m, 0.575m, 0.175m));
        if (diseaseNames.Any(IsDiabetesCondition))
            targetRatios.Add((0.20m, 0.55m, 0.25m));
        if (targetRatios.Count == 0)
            return 100m;

        var proteinEnergy = foodItems.Sum(item => item.Food.Protein * item.Quantity) * 4m;
        var carbEnergy = foodItems.Sum(item => item.Food.Carb * item.Quantity) * 4m;
        var fatEnergy = foodItems.Sum(item => item.Food.Fat * item.Quantity) * 9m;
        var totalEnergy = proteinEnergy + carbEnergy + fatEnergy;
        if (totalEnergy <= 0)
            return 0m;

        var actualRatios = (
            Protein: proteinEnergy / totalEnergy,
            Carb: carbEnergy / totalEnergy,
            Fat: fatEnergy / totalEnergy);
        var scores = targetRatios.Select(target =>
            100m * Math.Max(
                0m,
                1m - (
                    Math.Abs(actualRatios.Protein - target.Protein) +
                    Math.Abs(actualRatios.Carb - target.Carb) +
                    Math.Abs(actualRatios.Fat - target.Fat)) / 2m));
        return scores.Average();
    }

    private static (decimal Score, decimal Protein, decimal Carb, decimal Fat) CalculateMacroBalanceScore(
        decimal proteinGrams,
        decimal carbGrams,
        decimal fatGrams)
    {
        var proteinEnergy = proteinGrams * 4m;
        var carbEnergy = carbGrams * 4m;
        var fatEnergy = fatGrams * 9m;
        var totalEnergy = proteinEnergy + carbEnergy + fatEnergy;
        if (totalEnergy <= 0)
            return (0m, 0m, 0m, 0m);

        var proteinPercentage = proteinEnergy / totalEnergy * 100m;
        var carbPercentage = carbEnergy / totalEnergy * 100m;
        var fatPercentage = fatEnergy / totalEnergy * 100m;
        var score = 100m * Math.Max(
            0m,
            1m - (
                Math.Abs(proteinPercentage - 20m) / 20m +
                Math.Abs(carbPercentage - 50m) / 50m +
                Math.Abs(fatPercentage - 30m) / 30m) / 3m);
        return (score, proteinPercentage, carbPercentage, fatPercentage);
    }

    private static decimal CalculateTotalMealPlanScore(
        decimal goalScore,
        decimal diseaseScore,
        decimal balanceScore,
        decimal favoriteScore)
        => 0.45m * goalScore + 0.35m * diseaseScore + 0.1m * balanceScore + 0.1m * favoriteScore;

    private static decimal CalculateFavoriteScore(bool hasPreferences, bool hasMatch)
        => !hasPreferences || hasMatch ? 100m : 0m;

    private static decimal RelativeDifference(decimal actual, decimal target)
        => Math.Abs(actual - target) / Math.Max(target, 1m);

    private static (decimal Protein, decimal Carb, decimal Fat) GetMacroRatios(UserGoal goal, MealGoalType goalType)
    {
        if (goal.ProteinPercent is > 0 &&
            goal.CarbPercent is > 0 &&
            goal.FatPercent is > 0)
        {
            var total = goal.ProteinPercent.Value + goal.CarbPercent.Value + goal.FatPercent.Value;
            return (
                goal.ProteinPercent.Value / total,
                goal.CarbPercent.Value / total,
                goal.FatPercent.Value / total);
        }

        return goalType switch
        {
            MealGoalType.WeightLoss => (0.3m, 0.4m, 0.3m),
            MealGoalType.WeightGain => (0.3m, 0.45m, 0.25m),
            _ => (0.25m, 0.5m, 0.25m)
        };
    }

    private static MealGoalType GetGoalType(string goalName)
    {
        var normalizedName = RemoveDiacritics(goalName)
            .Replace('đ', 'd')
            .ToLowerInvariant();

        if (normalizedName.Contains("giam can") ||
            normalizedName.Contains("giam mo") ||
            normalizedName.Contains("weight loss") ||
            normalizedName.Contains("lose weight"))
        {
            return MealGoalType.WeightLoss;
        }

        if (normalizedName.Contains("tang can") ||
            normalizedName.Contains("tang co") ||
            normalizedName.Contains("weight gain") ||
            normalizedName.Contains("muscle"))
        {
            return MealGoalType.WeightGain;
        }

        return MealGoalType.General;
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
        return gender.Equals("male", StringComparison.OrdinalIgnoreCase) ||
            gender.Equals("m", StringComparison.OrdinalIgnoreCase)
            ? baseValue + 5m
            : baseValue - 161m;
    }

    private static decimal ActivityMultiplier(string activityLevel)
    {
        return activityLevel?.ToLowerInvariant() switch
        {
            "sedentary" => 1.2m,
            "light" or "lightly active" => 1.375m,
            "moderate" or "moderately active" => 1.55m,
            "active" or "very active" => 1.725m,
            "extra" or "extra active" => 1.9m,
            _ => 1.2m
        };
    }

    private enum MealGoalType
    {
        General,
        WeightLoss,
        WeightGain
    }

    private async Task RecalculateTotalsAsync(MealPlan mp, CancellationToken cancellationToken)
    {
        var withDetails = await _mealPlanRepository.GetWithDetailsAsync(mp.MealPlanID, cancellationToken);
        if (withDetails == null) return;
        mp.TotalCalories = withDetails.MealPlanDetails?.Where(IsDetailActive).Sum(d => (d.Food?.Calories ?? 0m) * d.Quantity) ?? 0m;
        mp.TotalProtein = withDetails.MealPlanDetails?.Where(IsDetailActive).Sum(d => (d.Food?.Protein ?? 0m) * d.Quantity) ?? 0m;
        mp.TotalCarb = withDetails.MealPlanDetails?.Where(IsDetailActive).Sum(d => (d.Food?.Carb ?? 0m) * d.Quantity) ?? 0m;
        mp.TotalFat = withDetails.MealPlanDetails?.Where(IsDetailActive).Sum(d => (d.Food?.Fat ?? 0m) * d.Quantity) ?? 0m;
        _mealPlanRepository.Update(mp);
        await _mealPlanRepository.SaveChangesAsync(cancellationToken);
    }
}
