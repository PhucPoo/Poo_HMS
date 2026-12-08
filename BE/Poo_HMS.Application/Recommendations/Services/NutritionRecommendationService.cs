using Poo_HMS.Application.Nutrition.DTOs;
using Poo_HMS.Application.Nutrition.Interfaces;
using Poo_HMS.Application.Recommendations.DTOs;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.Nutrition.Services;

public class NutritionRecommendationService : INutritionRecommendationService
{
    private const int MaximumMealsPerDay = 6;
    private const int FoodsPerMeal = 3;

    private readonly IHealthProfileRepository _healthProfileRepository;
    private readonly IFoodRepository _foodRepository;

    public NutritionRecommendationService(
        IHealthProfileRepository healthProfileRepository,
        IFoodRepository foodRepository)
    {
        _healthProfileRepository = healthProfileRepository;
        _foodRepository = foodRepository;
    }

    public async Task<RecommendationResultDto> RecommendAsync(
        RecommendationRequestDto request,
        CancellationToken cancellationToken = default)
    {
        if (request is null)
            return Failure("Request is required.");

        if (request.UserID <= 0)
            return Failure("A valid user ID is required.");

        if (request.MealsPerDay is < 1 or > MaximumMealsPerDay)
            return Failure($"MealsPerDay must be between 1 and {MaximumMealsPerDay}.");

        if (request.TargetCalories is <= 0)
            return Failure("TargetCalories must be greater than zero.");

        var healthProfile = await _healthProfileRepository.GetByUserIdAsync(
            request.UserID, cancellationToken);
        if (healthProfile is null)
            return Failure("Health profile not found for user.");

        var foods = await _foodRepository.GetActiveForRecommendationAsync(cancellationToken);
        if (foods.Count == 0)
            return Failure("No active foods are available for recommendations.");

        var favorites = await _foodRepository.GetFavoritesByUserIdAsync(
            request.UserID, cancellationToken);
        var foodsWithNutrition = foods.Where(food => food.Calories > 0).ToList();
        if (foodsWithNutrition.Count == 0)
            return Failure("No active foods have valid calorie data for recommendations.");

        var avoidedIngredients = ReadProfileValues(healthProfile.AvoidedIngredients);
        var eligibleFoods = foodsWithNutrition
            .Where(food => !ContainsAvoidedIngredient(food, avoidedIngredients))
            .ToList();

        if (eligibleFoods.Count == 0)
            return Failure("No active foods match the ingredients to avoid in the health profile.");

        var dailyCalories = request.TargetCalories ?? healthProfile.TDEE ?? 2000m;
        var goal = Normalize(request.Goal);
        if (goal.Contains("lose", StringComparison.Ordinal) ||
            goal.Contains("weight loss", StringComparison.Ordinal))
        {
            dailyCalories = Math.Max(1000m, dailyCalories - 500m);
        }
        else if (goal.Contains("gain", StringComparison.Ordinal) ||
                 goal.Contains("weight gain", StringComparison.Ordinal))
        {
            dailyCalories += 300m;
        }

        var caloriesPerMeal = dailyCalories / request.MealsPerDay;
        var caloriesPerFood = caloriesPerMeal / Math.Min(FoodsPerMeal, eligibleFoods.Count);
        var preferenceTerms = ReadProfileValues(healthProfile.FoodPreferences)
            .Concat(ReadProfileValues(healthProfile.DietaryConditions))
            .Concat(request.Conditions ?? [])
            .Concat(ReadProfileValues(healthProfile.DietType))
            .Concat(favorites
                .Where(favorite => favorite.Food is not null)
                .Select(favorite => favorite.Food!.FoodName))
            .Where(value => !string.IsNullOrWhiteSpace(value))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
        var conditions = ReadProfileValues(healthProfile.DietaryConditions)
            .Concat(request.Conditions ?? [])
            .Select(Normalize)
            .ToList();
        var targetMacros = GetTargetMacros(goal);
        var hasFavorites = favorites.Any(favorite => favorite.Food is not null);

        var rankedFoods = eligibleFoods
            .Select(food => ScoreFood(
                food,
                preferenceTerms,
                favorites,
                caloriesPerFood,
                targetMacros,
                conditions,
                hasFavorites))
            .OrderByDescending(scoredFood => scoredFood.Score)
            .ThenBy(scoredFood => scoredFood.Food.FoodID)
            .ToList();

        var plans = new List<MealPlanDto>(request.MealsPerDay);
        for (var mealIndex = 0; mealIndex < request.MealsPerDay; mealIndex++)
        {
            var selectedFoods = SelectFoodsForMeal(rankedFoods, mealIndex);
            var caloriesPerItem = caloriesPerMeal / selectedFoods.Count;
            var items = selectedFoods
                .Select(scoredFood => ToMealItem(scoredFood.Food, caloriesPerItem))
                .ToList();

            plans.Add(new MealPlanDto
            {
                MealType = GetMealType(mealIndex),
                Items = items,
                Calories = items.Sum(item => item.Calories ?? 0m),
                Protein = items.Sum(item => item.Protein ?? 0m),
                Carbs = items.Sum(item => item.Carbs ?? 0m),
                Fat = items.Sum(item => item.Fat ?? 0m),
                Notes = "Recommended using content-based filtering from your health profile, food preferences, and nutrition data."
            });
        }

        return new RecommendationResultDto
        {
            Success = true,
            Message = "Recommendations generated using content-based filtering.",
            Plans = plans
        };
    }

    private static ScoredFood ScoreFood(
        Food food,
        IReadOnlyCollection<string> preferenceTerms,
        IReadOnlyList<FavoriteFood> favorites,
        decimal targetCalories,
        (decimal Protein, decimal Carbs, decimal Fat) targetMacros,
        IReadOnlyCollection<string> conditions,
        bool hasFavorites)
    {
        var features = GetFoodFeatures(food);
        var matchingPreferences = preferenceTerms.Count == 0
            ? 0.5m
            : (decimal)preferenceTerms.Count(term => ContainsPhrase(features, term)) / preferenceTerms.Count;
        var favoriteSimilarity = hasFavorites
            ? favorites
                .Where(favorite => favorite.Food is not null)
                .Select(favorite => GetContentSimilarity(food, favorite.Food!))
                .DefaultIfEmpty(0m)
                .Max()
            : 0m;

        var calorieFit = Similarity(food.Calories, targetCalories);
        var proteinRatio = food.Protein * 4m / food.Calories;
        var carbRatio = food.Carb * 4m / food.Calories;
        var fatRatio = food.Fat * 9m / food.Calories;
        var macroFit = (
            Similarity(proteinRatio, targetMacros.Protein) +
            Similarity(carbRatio, targetMacros.Carbs) +
            Similarity(fatRatio, targetMacros.Fat)) / 3m;
        var fiberFit = Math.Clamp((food.Fiber ?? 0m) * 200m / food.Calories, 0m, 1m);
        var healthFit = (calorieFit * 0.4m) + (macroFit * 0.35m) + (fiberFit * 0.25m);

        if (conditions.Any(condition => condition.Contains("diabet", StringComparison.Ordinal)))
        {
            healthFit = (healthFit * 0.75m) +
                        (Similarity(carbRatio, 0.4m) * 0.15m) +
                        (fiberFit * 0.1m);
        }
        else if (conditions.Any(condition =>
                     condition.Contains("cardiovascular", StringComparison.Ordinal) ||
                     condition.Contains("dyslipid", StringComparison.Ordinal) ||
                     condition.Contains("heart", StringComparison.Ordinal)))
        {
            healthFit = (healthFit * 0.8m) +
                        (Similarity(fatRatio, 0.25m) * 0.1m) +
                        (fiberFit * 0.1m);
        }

        var score = hasFavorites
            ? (matchingPreferences * 0.3m) + (favoriteSimilarity * 0.3m) + (healthFit * 0.4m)
            : (matchingPreferences * 0.4m) + (healthFit * 0.6m);

        return new ScoredFood(food, score);
    }

    private static decimal GetContentSimilarity(Food food, Food favorite)
    {
        var foodTokens = Tokenize(GetFoodFeatures(food)).ToHashSet(StringComparer.Ordinal);
        var favoriteTokens = Tokenize(GetFoodFeatures(favorite)).ToHashSet(StringComparer.Ordinal);
        var unionCount = foodTokens.Union(favoriteTokens).Count();
        var textSimilarity = unionCount == 0
            ? 0m
            : (decimal)foodTokens.Intersect(favoriteTokens).Count() / unionCount;

        var foodCalories = Math.Max(food.Calories, 1m);
        var favoriteCalories = Math.Max(favorite.Calories, 1m);
        var nutrientSimilarity = (
            Similarity(food.Protein / foodCalories, favorite.Protein / favoriteCalories) +
            Similarity(food.Carb / foodCalories, favorite.Carb / favoriteCalories) +
            Similarity(food.Fat / foodCalories, favorite.Fat / favoriteCalories) +
            Similarity((food.Fiber ?? 0m) / foodCalories, (favorite.Fiber ?? 0m) / favoriteCalories)) / 4m;

        return (textSimilarity * 0.4m) + (nutrientSimilarity * 0.6m);
    }

    private static List<ScoredFood> SelectFoodsForMeal(
        IReadOnlyList<ScoredFood> rankedFoods,
        int mealIndex)
    {
        var count = Math.Min(FoodsPerMeal, rankedFoods.Count);
        var startIndex = (mealIndex * count) % rankedFoods.Count;
        var selected = new List<ScoredFood>(count);
        var categories = new HashSet<int>();

        for (var offset = 0; offset < rankedFoods.Count && selected.Count < count; offset++)
        {
            var candidate = rankedFoods[(startIndex + offset) % rankedFoods.Count];
            if (categories.Add(candidate.Food.CategoryID))
                selected.Add(candidate);
        }

        for (var offset = 0; offset < rankedFoods.Count && selected.Count < count; offset++)
        {
            var candidate = rankedFoods[(startIndex + offset) % rankedFoods.Count];
            if (!selected.Contains(candidate))
                selected.Add(candidate);
        }

        return selected;
    }

    private static MealItemDto ToMealItem(Food food, decimal targetCalories)
    {
        var quantity = targetCalories / food.Calories;
        return new MealItemDto
        {
            Name = food.FoodName,
            Quantity = Math.Round(quantity, 2),
            Unit = "serving",
            Calories = Math.Round(food.Calories * quantity, 1),
            Protein = Math.Round(food.Protein * quantity, 1),
            Carbs = Math.Round(food.Carb * quantity, 1),
            Fat = Math.Round(food.Fat * quantity, 1)
        };
    }

    private static (decimal Protein, decimal Carbs, decimal Fat) GetTargetMacros(string goal)
    {
        if (goal.Contains("lose", StringComparison.Ordinal) ||
            goal.Contains("weight loss", StringComparison.Ordinal))
            return (0.3m, 0.4m, 0.3m);

        if (goal.Contains("gain", StringComparison.Ordinal) ||
            goal.Contains("weight gain", StringComparison.Ordinal))
            return (0.3m, 0.45m, 0.25m);

        return (0.25m, 0.5m, 0.25m);
    }

    private static string GetMealType(int mealIndex)
    {
        var standardMealTypes = new[] { "Breakfast", "Lunch", "Dinner", "Snack", "Snack 2", "Snack 3" };
        return standardMealTypes[mealIndex];
    }

    private static bool ContainsAvoidedIngredient(Food food, IEnumerable<string> avoidedIngredients)
    {
        var foodFeatures = GetFoodFeatures(food);
        return avoidedIngredients.Any(ingredient => ContainsPhrase(foodFeatures, ingredient));
    }

    private static string GetFoodFeatures(Food food)
    {
        var features = new List<string>
        {
            food.FoodName,
            food.Description ?? string.Empty,
            food.FoodCategory?.CategoryName ?? string.Empty
        };
        features.AddRange(food.FoodIngredients
            .Where(foodIngredient => foodIngredient.Ingredient is not null)
            .Select(foodIngredient => foodIngredient.Ingredient.IngredientName));
        return string.Join(' ', features);
    }

    private static List<string> ReadProfileValues(string? value)
    {
        return string.IsNullOrWhiteSpace(value)
            ? []
            : value.Split(['\r', '\n', ',', ';'], StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .Where(item => item.Length > 0)
                .ToList();
    }

    private static string Normalize(string? value)
    {
        return string.Join(' ', Tokenize(value ?? string.Empty));
    }

    private static string[] Tokenize(string value)
    {
        var tokens = new List<string>();
        var current = new System.Text.StringBuilder();
        foreach (var character in value.ToLowerInvariant())
        {
            if (char.IsLetterOrDigit(character))
            {
                current.Append(character);
            }
            else if (current.Length > 0)
            {
                tokens.Add(current.ToString());
                current.Clear();
            }
        }

        if (current.Length > 0)
            tokens.Add(current.ToString());

        return tokens.ToArray();
    }

    private static bool ContainsPhrase(string features, string phrase)
    {
        var normalizedFeatures = $" {Normalize(features)} ";
        var normalizedPhrase = $" {Normalize(phrase)} ";
        return normalizedPhrase.Length > 2 &&
               normalizedFeatures.Contains(normalizedPhrase, StringComparison.Ordinal);
    }

    private static decimal Similarity(decimal value, decimal target)
    {
        if (target <= 0m)
            return value <= 0m ? 1m : 0m;

        return Math.Clamp(1m - (Math.Abs(value - target) / target), 0m, 1m);
    }

    private static RecommendationResultDto Failure(string message)
    {
        return new RecommendationResultDto
        {
            Success = false,
            Message = message
        };
    }

    private sealed record ScoredFood(Food Food, decimal Score);
}
