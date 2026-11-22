using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;
using Poo_HMS.Application.Foods.DTOs;
using Poo_HMS.Application.Foods.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.Foods.Services;

public class AdminFoodService : IAdminFoodService
{
    private const string UsdaSource = "USDA FoodData Central";
    private static readonly Regex IngredientAmountRegex = new(
        @"^\s*(?<amount>\d+(?:[.,]\d+)?(?:/\d+(?:[.,]\d+)?)?)\s*(?<unit>kg|g|gr|gram|grams|ml|l|quả|trái|củ|nhánh|tép|lát|muỗng|thìa|chén|bát|miếng|con|gói|bó|lá)?\s*(?<name>.+?)\s*$",
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant | RegexOptions.Compiled);

    private readonly IFoodRepository _foodRepository;
    private readonly IRepository<FoodCategory> _categoryRepository;
    private readonly IRepository<FoodIngredient> _foodIngredientRepository;
    private readonly IRepository<Ingredient> _ingredientRepository;
    private readonly IRepository<Review> _reviewRepository;
    private readonly IRepository<Report> _reportRepository;
    private readonly IUserRepository _userRepository;

    public AdminFoodService(
        IFoodRepository foodRepository,
        IRepository<FoodCategory> categoryRepository,
        IRepository<FoodIngredient> foodIngredientRepository,
        IRepository<Ingredient> ingredientRepository,
        IRepository<Review> reviewRepository,
        IRepository<Report> reportRepository,
        IUserRepository userRepository)
    {
        _foodRepository = foodRepository;
        _categoryRepository = categoryRepository;
        _foodIngredientRepository = foodIngredientRepository;
        _ingredientRepository = ingredientRepository;
        _reviewRepository = reviewRepository;
        _reportRepository = reportRepository;
        _userRepository = userRepository;
    }

    // function CreateFoodAsync - Admin: Create new food item with ingredients
    public async Task<FoodResultDto> CreateFoodAsync(CreateFoodRequestDto request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.FoodName))
        {
            return Fail("Food name is required.");
        }

        var category = await _categoryRepository.GetByIdAsync(request.CategoryID, cancellationToken);
        if (category is null)
        {
            return Fail("Category was not found.");
        }

        var requestedIngredients = request.Ingredients ?? new List<ManageFoodIngredientRequestDto>();
        var ingredientBuild = await BuildFoodIngredientsAsync(
            requestedIngredients,
            requireCompleteNutrition: true,
            cancellationToken);
        if (ingredientBuild.Error is not null)
        {
            return Fail(ingredientBuild.Error);
        }

        var food = new Food
        {
            CategoryID = request.CategoryID,
            FoodName = request.FoodName.Trim(),
            Description = request.Description?.Trim(),
            Calories = ingredientBuild.Calories!.Value,
            Protein = request.Protein,
            Carb = request.Carb,
            Fat = request.Fat,
            Fiber = request.Fiber,
            VitaminA = request.VitaminA,
            VitaminC = request.VitaminC,
            VitaminD = request.VitaminD,
            Calcium = request.Calcium,
            Iron = request.Iron,
            Zinc = request.Zinc,
            Magnesium = request.Magnesium,
            Image = request.Image?.Trim(),
            CookingTime = request.CookingTime,
            Difficulty = request.Difficulty?.Trim(),
            IsActive = request.IsActive,
            CreatedAt = DateTime.UtcNow
        };

        await _foodRepository.AddAsync(food, cancellationToken);
        await _foodRepository.SaveChangesAsync(cancellationToken);

        ingredientBuild.Links.ForEach(link => link.FoodID = food.FoodID);
        await _foodIngredientRepository.AddRangeAsync(ingredientBuild.Links, cancellationToken);
        await _foodIngredientRepository.SaveChangesAsync(cancellationToken);

        var catDict = new Dictionary<int, string> { { category.CategoryID, category.CategoryName } };
        return new FoodResultDto
        {
            Success = true,
            Message = "Food item created successfully.",
            Data = MapToDto(food, catDict)
        };
    }

    // function UpdateFoodAsync - Admin: Update existing food item
    public async Task<FoodResultDto> UpdateFoodAsync(int foodId, UpdateFoodRequestDto request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.FoodName))
        {
            return Fail("Food name is required.");
        }

        var food = await _foodRepository.GetByIdAsync(foodId, cancellationToken);
        if (food is null)
        {
            return Fail("Food was not found.");
        }

        var category = await _categoryRepository.GetByIdAsync(request.CategoryID, cancellationToken);
        if (category is null)
        {
            return Fail("Category was not found.");
        }

        var requestedIngredients = request.Ingredients ?? new List<ManageFoodIngredientRequestDto>();
        var ingredientBuild = await BuildFoodIngredientsAsync(
            requestedIngredients,
            requireCompleteNutrition: false,
            cancellationToken);
        if (ingredientBuild.Error is not null)
        {
            return Fail(ingredientBuild.Error);
        }

        food.CategoryID = request.CategoryID;
        food.FoodName = request.FoodName.Trim();
        food.Description = request.Description?.Trim();
        if (ingredientBuild.Calories.HasValue)
        {
            food.Calories = ingredientBuild.Calories.Value;
        }
        food.Protein = request.Protein;
        food.Carb = request.Carb;
        food.Fat = request.Fat;
        food.Fiber = request.Fiber;
        food.VitaminA = request.VitaminA;
        food.VitaminC = request.VitaminC;
        food.VitaminD = request.VitaminD;
        food.Calcium = request.Calcium;
        food.Iron = request.Iron;
        food.Zinc = request.Zinc;
        food.Magnesium = request.Magnesium;
        food.Image = request.Image?.Trim();
        food.CookingTime = request.CookingTime;
        food.Difficulty = request.Difficulty?.Trim();
        food.IsActive = request.IsActive;
        food.UpdatedAt = DateTime.UtcNow;

        _foodRepository.Update(food);

        if (requestedIngredients.Count > 0)
        {
            var existingIngredients = await _foodIngredientRepository.FindAsync(fi => fi.FoodID == foodId, cancellationToken);
            _foodIngredientRepository.RemoveRange(existingIngredients);

            ingredientBuild.Links.ForEach(link => link.FoodID = foodId);
            await _foodIngredientRepository.AddRangeAsync(ingredientBuild.Links, cancellationToken);
        }

        await _foodRepository.SaveChangesAsync(cancellationToken);
        var catDict = new Dictionary<int, string> { { category.CategoryID, category.CategoryName } };
        return new FoodResultDto
        {
            Success = true,
            Message = "Food item updated successfully.",
            Data = MapToDto(food, catDict)
        };
    }

    // function DeleteFoodAsync - Admin: Delete food item
    public async Task<FoodResultDto> DeleteFoodAsync(int foodId, CancellationToken cancellationToken = default)
    {
        var food = await _foodRepository.GetByIdAsync(foodId, cancellationToken);
        if (food is null)
        {
            return Fail("Food was not found.");
        }

        var ingredients = await _foodIngredientRepository.FindAsync(fi => fi.FoodID == foodId, cancellationToken);
        _foodIngredientRepository.RemoveRange(ingredients);

        _foodRepository.Remove(food);
        await _foodRepository.SaveChangesAsync(cancellationToken);

        return new FoodResultDto
        {
            Success = true,
            Message = "Food item deleted successfully."
        };
    }

    // function GetAllFoodsAsync - Admin: View all foods including inactive ones
    public async Task<FoodResultDto> GetAllFoodsAsync(CancellationToken cancellationToken = default)
    {
        var foods = await _foodRepository.GetAllAsync(cancellationToken);
        var categories = await _categoryRepository.GetAllAsync(cancellationToken);
        var catDict = categories.ToDictionary(c => c.CategoryID, c => c.CategoryName);

        return new FoodResultDto
        {
            Success = true,
            Message = $"Retrieved all {foods.Count} food(s).",
            Foods = foods.Select(f => MapToDto(f, catDict)).ToList()
        };
    }

    public async Task<FoodResultDto> GetFoodDetailAsync(int foodId, CancellationToken cancellationToken = default)
    {
        var food = await _foodRepository.GetByIdAsync(foodId, cancellationToken);
        if (food is null)
        {
            return Fail("Food was not found.");
        }

        var category = await _categoryRepository.GetByIdAsync(food.CategoryID, cancellationToken);
        var foodIngredients = await _foodIngredientRepository.FindAsync(
            ingredient => ingredient.FoodID == foodId,
            cancellationToken);
        var ingredientIds = foodIngredients.Select(ingredient => ingredient.IngredientID).Distinct().ToList();
        IReadOnlyList<Ingredient> ingredients = ingredientIds.Count == 0
            ? Array.Empty<Ingredient>()
            : await _ingredientRepository.FindAsync(
                ingredient => ingredientIds.Contains(ingredient.IngredientID),
                cancellationToken);
        var ingredientById = ingredients.ToDictionary(ingredient => ingredient.IngredientID);
        var reviews = await _reviewRepository.FindAsync(
            review => review.FoodID == foodId && review.Status == "Visible",
            cancellationToken);

        var detail = new FoodDetailDto
        {
            FoodID = food.FoodID,
            CategoryID = food.CategoryID,
            CategoryName = category?.CategoryName ?? "Unknown",
            FoodName = food.FoodName,
            Description = food.Description,
            Calories = food.Calories,
            Protein = food.Protein,
            Carb = food.Carb,
            Fat = food.Fat,
            Fiber = food.Fiber,
            VitaminA = food.VitaminA,
            VitaminC = food.VitaminC,
            VitaminD = food.VitaminD,
            Calcium = food.Calcium,
            Iron = food.Iron,
            Zinc = food.Zinc,
            Magnesium = food.Magnesium,
            Image = food.Image,
            CookingTime = food.CookingTime,
            Difficulty = food.Difficulty,
            IsActive = food.IsActive,
            CreatedAt = food.CreatedAt,
            UpdatedAt = food.UpdatedAt,
            Ingredients = foodIngredients.Select(ingredient => new FoodIngredientDto
            {
                FoodIngredientID = ingredient.FoodIngredientID,
                FoodID = ingredient.FoodID,
                IngredientID = ingredient.IngredientID,
                IngredientName = ingredientById.TryGetValue(ingredient.IngredientID, out var linkedIngredient)
                    ? linkedIngredient.IngredientName
                    : "Unknown",
                Quantity = ingredient.Quantity,
                Unit = ingredient.Unit,
                CaloriesPer100g = linkedIngredient?.CaloriesPer100g,
                NutritionSource = linkedIngredient?.NutritionSource
            }).ToList(),
            AverageRating = reviews.Count > 0 ? Math.Round((decimal)reviews.Average(review => review.Rating), 1) : 0,
            ReviewCount = reviews.Count,
            IsFavorite = false
        };

        return new FoodResultDto
        {
            Success = true,
            Message = "Food details retrieved successfully.",
            FoodDetail = detail
        };
    }

    // function SearchFoodsAsync - Admin: Search all foods by keyword
    public async Task<FoodResultDto> SearchFoodsAsync(string keyword, CancellationToken cancellationToken = default)
    {
        var foods = await _foodRepository.GetAllAsync(cancellationToken);
        var categories = await _categoryRepository.GetAllAsync(cancellationToken);
        var catDict = categories.ToDictionary(c => c.CategoryID, c => c.CategoryName);

        if (string.IsNullOrWhiteSpace(keyword))
        {
            return new FoodResultDto
            {
                Success = true,
                Message = $"Retrieved {foods.Count} food(s).",
                Foods = foods.Select(f => MapToDto(f, catDict)).ToList()
            };
        }

        var kw = keyword.Trim();
        var searchResults = foods
            .Where(f =>
                f.FoodName.Contains(kw, StringComparison.OrdinalIgnoreCase) ||
                (!string.IsNullOrEmpty(f.Description) && f.Description.Contains(kw, StringComparison.OrdinalIgnoreCase)))
            .Select(f => MapToDto(f, catDict))
            .ToList();

        return new FoodResultDto
        {
            Success = true,
            Message = $"Found {searchResults.Count} food(s) matching '{kw}'.",
            Foods = searchResults
        };
    }

    // function FilterFoodsAsync - Admin: Filter all foods by criteria
    public async Task<FoodResultDto> FilterFoodsAsync(FoodFilterDto filter, CancellationToken cancellationToken = default)
    {
        var keyword = filter.Keyword?.Trim();
        var hasKeyword = !string.IsNullOrWhiteSpace(keyword);
        var difficulty = filter.Difficulty?.Trim();
        var hasDifficulty = !string.IsNullOrWhiteSpace(difficulty);
        var pageNumber = Math.Max(filter.Page, 1);
        var pageSize = Math.Clamp(filter.PageSize, 1, 100);

        var (foods, totalCount) = await _foodRepository.GetPageAsync(
            food =>
                (!hasKeyword ||
                    food.FoodName.Contains(keyword!) ||
                    (food.Description != null && food.Description.Contains(keyword!))) &&
                (!filter.CategoryID.HasValue || food.CategoryID == filter.CategoryID.Value) &&
                (!filter.IsActive.HasValue || food.IsActive == filter.IsActive.Value) &&
                (!filter.MinCalories.HasValue || food.Calories >= filter.MinCalories.Value) &&
                (!filter.MaxCalories.HasValue || food.Calories <= filter.MaxCalories.Value) &&
                (!filter.MinProtein.HasValue || food.Protein >= filter.MinProtein.Value) &&
                (!filter.MaxProtein.HasValue || food.Protein <= filter.MaxProtein.Value) &&
                (!filter.MinCarb.HasValue || food.Carb >= filter.MinCarb.Value) &&
                (!filter.MaxCarb.HasValue || food.Carb <= filter.MaxCarb.Value) &&
                (!filter.MinFat.HasValue || food.Fat >= filter.MinFat.Value) &&
                (!filter.MaxFat.HasValue || food.Fat <= filter.MaxFat.Value) &&
                (!hasDifficulty || (food.Difficulty != null && food.Difficulty.ToLower() == difficulty!.ToLower())) &&
                (!filter.MaxCookingTime.HasValue ||
                    (food.CookingTime.HasValue && food.CookingTime.Value <= filter.MaxCookingTime.Value)),
            pageNumber,
            pageSize,
            cancellationToken);

        var categories = await _categoryRepository.GetAllAsync(cancellationToken);
        var catDict = categories.ToDictionary(c => c.CategoryID, c => c.CategoryName);

        return new FoodResultDto
        {
            Success = true,
            Message = $"Retrieved {foods.Count} of {totalCount} matching food(s).",
            Foods = foods.Select(food => MapToDto(food, catDict)).ToList(),
            PageNumber = pageNumber,
            PageSize = pageSize,
            TotalCount = totalCount,
            TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize)
        };
    }

    // function ToggleFoodStatusAsync - Admin: Toggle food active status
    public async Task<FoodResultDto> ToggleFoodStatusAsync(int foodId, bool isActive, CancellationToken cancellationToken = default)
    {
        var food = await _foodRepository.GetByIdAsync(foodId, cancellationToken);
        if (food is null)
        {
            return Fail("Food was not found.");
        }

        food.IsActive = isActive;
        food.UpdatedAt = DateTime.UtcNow;

        _foodRepository.Update(food);
        await _foodRepository.SaveChangesAsync(cancellationToken);

        var categories = await _categoryRepository.GetAllAsync(cancellationToken);
        var catDict = categories.ToDictionary(c => c.CategoryID, c => c.CategoryName);

        return new FoodResultDto
        {
            Success = true,
            Message = $"Food active status set to '{isActive}'.",
            Data = MapToDto(food, catDict)
        };
    }

    // function UpdateNutritionAsync - Admin: Update food nutritional values
    public async Task<FoodResultDto> UpdateNutritionAsync(int foodId, FoodNutritionDto request, CancellationToken cancellationToken = default)
    {
        var food = await _foodRepository.GetByIdAsync(foodId, cancellationToken);
        if (food is null)
        {
            return Fail("Food was not found.");
        }

        var foodIngredients = await _foodIngredientRepository.FindAsync(
            ingredient => ingredient.FoodID == foodId,
            cancellationToken);
        var ingredientIds = foodIngredients.Select(ingredient => ingredient.IngredientID).Distinct().ToList();
        var ingredients = ingredientIds.Count == 0
            ? Array.Empty<Ingredient>()
            : await _ingredientRepository.FindAsync(
                ingredient => ingredientIds.Contains(ingredient.IngredientID),
                cancellationToken);
        var calculatedCalories = CalculateCalories(foodIngredients, ingredients.ToDictionary(ingredient => ingredient.IngredientID));
        if (!calculatedCalories.HasValue)
        {
            return Fail("Calories must be calculated from ingredient quantities and USDA values per 100 g.");
        }

        food.Calories = calculatedCalories.Value;
        food.Protein = request.Protein;
        food.Carb = request.Carb;
        food.Fat = request.Fat;
        food.Fiber = request.Fiber;
        food.VitaminA = request.VitaminA;
        food.VitaminC = request.VitaminC;
        food.VitaminD = request.VitaminD;
        food.Calcium = request.Calcium;
        food.Iron = request.Iron;
        food.Zinc = request.Zinc;
        food.Magnesium = request.Magnesium;
        food.UpdatedAt = DateTime.UtcNow;
        request.Calories = calculatedCalories.Value;

        _foodRepository.Update(food);
        await _foodRepository.SaveChangesAsync(cancellationToken);

        return new FoodResultDto
        {
            Success = true,
            Message = "Food nutritional values updated successfully.",
            Nutrition = request
        };
    }

    // function ManageIngredientsAsync - Admin: Manage and update food ingredients
    public async Task<FoodResultDto> ManageIngredientsAsync(
        int foodId,
        List<ManageFoodIngredientRequestDto> request,
        CancellationToken cancellationToken = default)
    {
        var food = await _foodRepository.GetByIdAsync(foodId, cancellationToken);
        if (food is null)
        {
            return Fail("Food was not found.");
        }

        var ingredientBuild = await BuildFoodIngredientsAsync(
            request,
            requireCompleteNutrition: false,
            cancellationToken: cancellationToken);
        if (ingredientBuild.Error is not null)
        {
            return Fail(ingredientBuild.Error);
        }

        var existing = await _foodIngredientRepository.FindAsync(fi => fi.FoodID == foodId, cancellationToken);
        _foodIngredientRepository.RemoveRange(existing);

        if (ingredientBuild.Links.Count > 0)
        {
            ingredientBuild.Links.ForEach(link => link.FoodID = foodId);
            await _foodIngredientRepository.AddRangeAsync(ingredientBuild.Links, cancellationToken);
        }

        if (ingredientBuild.Calories.HasValue)
        {
            food.Calories = ingredientBuild.Calories.Value;
        }
        food.UpdatedAt = DateTime.UtcNow;
        _foodRepository.Update(food);
        await _foodRepository.SaveChangesAsync(cancellationToken);
        return new FoodResultDto
        {
            Success = true,
            Message = $"Ingredients updated successfully ({request.Count} item(s))."
        };
    }

    private async Task<(List<FoodIngredient> Links, decimal? Calories, string? Error)>
        BuildFoodIngredientsAsync(
            IReadOnlyList<ManageFoodIngredientRequestDto> request,
            bool requireCompleteNutrition,
            CancellationToken cancellationToken)
    {
        var links = new List<FoodIngredient>();
        if (request.Count == 0)
        {
            return requireCompleteNutrition
                ? (links, null, "Add at least one ingredient with a measured quantity before creating a food.")
                : (links, null, null);
        }

        if (request.Any(item => item.IngredientID <= 0) ||
            request.Select(item => item.IngredientID).Distinct().Count() != request.Count)
        {
            return (links, null, "Select each ingredient only once.");
        }

        if (request.Any(item => item.Quantity.HasValue && item.Quantity.Value <= 0))
        {
            return (links, null, "Ingredient quantities must be greater than zero.");
        }

        if (request.Any(item => item.Quantity.HasValue && item.Quantity.Value > 99999999.99m))
        {
            return (links, null, "Ingredient quantities cannot exceed 99999999.99.");
        }

        var ingredientIds = request.Select(item => item.IngredientID).ToList();
        var ingredients = await _ingredientRepository.FindAsync(
            ingredient => ingredientIds.Contains(ingredient.IngredientID),
            cancellationToken);
        var ingredientById = ingredients.ToDictionary(ingredient => ingredient.IngredientID);
        if (ingredientById.Count != ingredientIds.Count)
        {
            return (links, null, "One or more selected ingredients were not found.");
        }

        foreach (var item in request)
        {
            var ingredient = ingredientById[item.IngredientID];

            if (requireCompleteNutrition &&
                (!item.Quantity.HasValue ||
                 !IsMassUnit(item.Unit) ||
                 !ingredient.CaloriesPer100g.HasValue))
            {
                return (
                    links,
                    null,
                    $"'{ingredient.IngredientName}' needs a measured gram quantity and a kcal/100 g value in Ingredients before this food can be created.");
            }

            links.Add(new FoodIngredient
            {
                IngredientID = item.IngredientID,
                Quantity = item.Quantity,
                Unit = item.Unit?.Trim()
            });
        }

        return (
            links,
            CalculateCalories(links, ingredientById),
            null);
    }

    private async Task RecalculateFoodsUsingIngredientsAsync(
        IReadOnlyCollection<int> ingredientIds,
        CancellationToken cancellationToken)
    {
        if (ingredientIds.Count == 0)
        {
            return;
        }

        var relatedLinks = await _foodIngredientRepository.FindAsync(
            link => ingredientIds.Contains(link.IngredientID),
            cancellationToken);
        var foodIds = relatedLinks.Select(link => link.FoodID).Distinct().ToList();
        if (foodIds.Count == 0)
        {
            return;
        }

        var allFoodLinks = await _foodIngredientRepository.FindAsync(
            link => foodIds.Contains(link.FoodID),
            cancellationToken);
        var linkedIngredientIds = allFoodLinks.Select(link => link.IngredientID).Distinct().ToList();
        var ingredients = await _ingredientRepository.FindAsync(
            ingredient => linkedIngredientIds.Contains(ingredient.IngredientID),
            cancellationToken);
        var ingredientById = ingredients.ToDictionary(ingredient => ingredient.IngredientID);

        foreach (var group in allFoodLinks.GroupBy(link => link.FoodID))
        {
            var calories = CalculateCalories(group.ToList(), ingredientById);
            if (!calories.HasValue)
            {
                continue;
            }

            var food = await _foodRepository.GetByIdAsync(group.Key, cancellationToken);
            if (food is null)
            {
                continue;
            }

            food.Calories = calories.Value;
            food.UpdatedAt = DateTime.UtcNow;
            _foodRepository.Update(food);
        }

        await _foodRepository.SaveChangesAsync(cancellationToken);
    }

    private static decimal? CalculateCalories(
        IReadOnlyCollection<FoodIngredient> foodIngredients,
        IReadOnlyDictionary<int, Ingredient> ingredients)
    {
        if (foodIngredients.Count == 0)
        {
            return null;
        }

        decimal totalCalories = 0;
        foreach (var foodIngredient in foodIngredients)
        {
            if (!foodIngredient.Quantity.HasValue ||
                !TryConvertToGrams(foodIngredient.Quantity.Value, foodIngredient.Unit, out var quantityInGrams) ||
                !ingredients.TryGetValue(foodIngredient.IngredientID, out var ingredient) ||
                !ingredient.CaloriesPer100g.HasValue)
            {
                return null;
            }

            totalCalories += ingredient.CaloriesPer100g.Value * quantityInGrams / 100m;
        }

        return Math.Round(totalCalories, 2, MidpointRounding.AwayFromZero);
    }

    private static bool IsMassUnit(string? unit)
    {
        return unit?.Trim().ToLowerInvariant() is "g" or "gr" or "gram" or "grams" or "kg";
    }

    private static bool TryConvertToGrams(decimal quantity, string? unit, out decimal quantityInGrams)
    {
        switch (unit?.Trim().ToLowerInvariant())
        {
            case "g":
            case "gr":
            case "gram":
            case "grams":
                quantityInGrams = quantity;
                return true;
            case "kg":
                quantityInGrams = quantity * 1000m;
                return true;
            default:
                quantityInGrams = 0;
                return false;
        }
    }

    private static IReadOnlyList<ParsedIngredient> ParseIngredientsFromDescription(string? description)
    {
        if (string.IsNullOrWhiteSpace(description))
        {
            return Array.Empty<ParsedIngredient>();
        }

        var markerIndex = description.IndexOf("Nguyên liệu", StringComparison.OrdinalIgnoreCase);
        if (markerIndex < 0)
        {
            return Array.Empty<ParsedIngredient>();
        }

        var colonIndex = description.IndexOf(':', markerIndex);
        if (colonIndex < 0)
        {
            return Array.Empty<ParsedIngredient>();
        }

        var ingredientsText = description[(colonIndex + 1)..];
        foreach (var endMarker in new[] { "Cách làm", "Cách chế biến", "Hướng dẫn", "Dinh dưỡng" })
        {
            var endIndex = ingredientsText.IndexOf(endMarker, StringComparison.OrdinalIgnoreCase);
            if (endIndex >= 0)
            {
                ingredientsText = ingredientsText[..endIndex];
            }
        }

        var parsed = new List<ParsedIngredient>();
        foreach (var itemText in Regex.Split(ingredientsText, @"[,;\r\n]|\s+\bvà\b\s+", RegexOptions.IgnoreCase))
        {
            var text = itemText.Trim().Trim('.', '-', '•');
            if (text.Length == 0)
            {
                continue;
            }

            var match = IngredientAmountRegex.Match(text);
            if (!match.Success || string.IsNullOrWhiteSpace(match.Groups["name"].Value))
            {
                parsed.Add(new ParsedIngredient(text, null, null));
                continue;
            }

            var name = match.Groups["name"].Value.Trim().Trim('.', '-', '•');
            var amount = ParseAmount(match.Groups["amount"].Value);
            var unit = match.Groups["unit"].Value.ToLowerInvariant();
            if (unit == "kg")
            {
                amount *= 1000m;
                unit = "g";
            }
            else if (unit is "gr" or "gram" or "grams")
            {
                unit = "g";
            }

            parsed.Add(new ParsedIngredient(name, amount, unit.Length == 0 ? null : unit));
        }

        return parsed
            .GroupBy(item => NormalizeIngredientName(item.Name))
            .Select(group =>
            {
                var first = group.First();
                var sameUnit = group.All(item => string.Equals(item.Unit, first.Unit, StringComparison.OrdinalIgnoreCase));
                var allQuantitiesKnown = group.All(item => item.Quantity.HasValue);
                return new ParsedIngredient(
                    first.Name,
                    sameUnit && allQuantitiesKnown ? group.Sum(item => item.Quantity!.Value) : null,
                    sameUnit ? first.Unit : null);
            })
            .ToList();
    }

    private static decimal ParseAmount(string value)
    {
        var normalized = value.Replace(',', '.');
        var fractionParts = normalized.Split('/');
        if (fractionParts.Length == 2 &&
            decimal.TryParse(fractionParts[0], NumberStyles.Number, CultureInfo.InvariantCulture, out var numerator) &&
            decimal.TryParse(fractionParts[1], NumberStyles.Number, CultureInfo.InvariantCulture, out var denominator) &&
            denominator != 0)
        {
            return numerator / denominator;
        }

        return decimal.TryParse(normalized, NumberStyles.Number, CultureInfo.InvariantCulture, out var amount)
            ? amount
            : 0;
    }

    private static string NormalizeIngredientName(string name)
    {
        var decomposed = name.Trim().Normalize(NormalizationForm.FormD);
        var normalized = new StringBuilder(decomposed.Length);
        foreach (var character in decomposed)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(character) != UnicodeCategory.NonSpacingMark)
            {
                normalized.Append(character);
            }
        }

        return normalized.ToString()
            .Replace('đ', 'd')
            .Replace('Đ', 'D')
            .ToLowerInvariant();
    }

    private static IngredientCatalogDto MapIngredientToDto(Ingredient ingredient)
    {
        return new IngredientCatalogDto
        {
            IngredientID = ingredient.IngredientID,
            IngredientName = ingredient.IngredientName,
            CaloriesPer100g = ingredient.CaloriesPer100g,
            NutritionSource = ingredient.NutritionSource
        };
    }

    private sealed record ParsedIngredient(string Name, decimal? Quantity, string? Unit);

    public async Task<FoodResultDto> GetIngredientCatalogAsync(CancellationToken cancellationToken = default)
    {
        var ingredients = await _ingredientRepository.GetAllAsync(cancellationToken);
        var catalog = ingredients
            .OrderBy(ingredient => ingredient.IngredientName)
            .Select(ingredient => MapIngredientToDto(ingredient))
            .ToList();

        return new FoodResultDto
        {
            Success = true,
            Message = $"Retrieved {catalog.Count} ingredient(s).",
            IngredientCatalog = catalog
        };
    }

    public async Task<FoodResultDto> CreateIngredientAsync(
        CreateIngredientRequestDto request,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.IngredientName))
        {
            return Fail("Ingredient name is required.");
        }

        if (request.CaloriesPer100g < 0 || request.CaloriesPer100g > 999999.99m)
        {
            return Fail("Calories per 100 g must be between 0 and 999999.99.");
        }

        if (request.IngredientName.Trim().Length > 100)
        {
            return Fail("Ingredient names can contain up to 100 characters.");
        }

        var normalizedName = NormalizeIngredientName(request.IngredientName);
        var ingredients = await _ingredientRepository.GetAllAsync(cancellationToken);
        if (ingredients.Any(ingredient => NormalizeIngredientName(ingredient.IngredientName) == normalizedName))
        {
            return Fail("An ingredient with this name already exists.");
        }

        var ingredient = new Ingredient
        {
            IngredientName = request.IngredientName.Trim(),
            Unit = "g",
            CaloriesPer100g = request.CaloriesPer100g,
            NutritionSource = UsdaSource,
            CreatedAt = DateTime.UtcNow
        };

        await _ingredientRepository.AddAsync(ingredient, cancellationToken);
        await _ingredientRepository.SaveChangesAsync(cancellationToken);

        return new FoodResultDto
        {
            Success = true,
            Message = "Ingredient created successfully.",
            Ingredient = MapIngredientToDto(ingredient)
        };
    }

    public async Task<FoodResultDto> UpdateIngredientAsync(
        int ingredientId,
        CreateIngredientRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var ingredient = await _ingredientRepository.GetByIdAsync(ingredientId, cancellationToken);
        if (ingredient is null)
        {
            return Fail("Ingredient not found.");
        }

        if (string.IsNullOrWhiteSpace(request.IngredientName))
        {
            return Fail("Ingredient name is required.");
        }

        if (request.CaloriesPer100g < 0 || request.CaloriesPer100g > 999999.99m)
        {
            return Fail("Calories per 100 g must be between 0 and 999999.99.");
        }

        if (request.IngredientName.Trim().Length > 100)
        {
            return Fail("Ingredient names can contain up to 100 characters.");
        }

        var normalizedName = NormalizeIngredientName(request.IngredientName);
        var ingredients = await _ingredientRepository.GetAllAsync(cancellationToken);
        if (ingredients.Any(item =>
                item.IngredientID != ingredientId &&
                NormalizeIngredientName(item.IngredientName) == normalizedName))
        {
            return Fail("An ingredient with this name already exists.");
        }

        var caloriesChanged = ingredient.CaloriesPer100g != request.CaloriesPer100g;
        ingredient.IngredientName = request.IngredientName.Trim();
        ingredient.CaloriesPer100g = request.CaloriesPer100g;
        _ingredientRepository.Update(ingredient);
        await _ingredientRepository.SaveChangesAsync(cancellationToken);

        if (caloriesChanged)
        {
            await RecalculateFoodsUsingIngredientsAsync([ingredientId], cancellationToken);
        }

        return new FoodResultDto
        {
            Success = true,
            Message = "Ingredient updated successfully.",
            Ingredient = MapIngredientToDto(ingredient)
        };
    }

    public async Task<FoodResultDto> DeleteIngredientAsync(
        int ingredientId,
        CancellationToken cancellationToken = default)
    {
        var ingredient = await _ingredientRepository.GetByIdAsync(ingredientId, cancellationToken);
        if (ingredient is null)
        {
            return Fail("Ingredient not found.");
        }

        var links = await _foodIngredientRepository.FindAsync(link => link.IngredientID == ingredientId, cancellationToken);
        if (links.Count > 0)
        {
            return Fail($"Cannot delete this ingredient because {links.Select(link => link.FoodID).Distinct().Count()} food(s) are using it.");
        }

        _ingredientRepository.Remove(ingredient);
        await _ingredientRepository.SaveChangesAsync(cancellationToken);

        return new FoodResultDto
        {
            Success = true,
            Message = "Ingredient deleted successfully."
        };
    }

    public async Task<FoodResultDto> BackfillIngredientsAsync(CancellationToken cancellationToken = default)
    {
        var foods = await _foodRepository.GetAllAsync(cancellationToken);
        var ingredients = (await _ingredientRepository.GetAllAsync(cancellationToken)).ToList();
        var existingLinks = await _foodIngredientRepository.GetAllAsync(cancellationToken);
        var ingredientByName = ingredients
            .GroupBy(ingredient => NormalizeIngredientName(ingredient.IngredientName))
            .ToDictionary(group => group.Key, group => group.First());
        var existingIngredientNamesByFood = existingLinks
            .Select(link => (
                link.FoodID,
                IngredientName: ingredients.FirstOrDefault(ingredient => ingredient.IngredientID == link.IngredientID)?.IngredientName))
            .Where(item => !string.IsNullOrWhiteSpace(item.IngredientName))
            .Select(item => (item.FoodID, NormalizedName: NormalizeIngredientName(item.IngredientName!)))
            .ToHashSet();
        var pendingPairs = new HashSet<(int FoodID, string NormalizedName)>();
        var pendingLinks = new List<(int FoodID, Ingredient Ingredient, ParsedIngredient Parsed)>();
        var newIngredientCount = 0;
        var updatedFoodCount = 0;

        foreach (var food in foods)
        {
            var parsedIngredients = ParseIngredientsFromDescription(food.Description);
            var addedToFood = false;
            foreach (var parsed in parsedIngredients)
            {
                var normalizedName = NormalizeIngredientName(parsed.Name);
                if (normalizedName.Length == 0)
                {
                    continue;
                }

                if (!pendingPairs.Add((food.FoodID, normalizedName)) ||
                    existingIngredientNamesByFood.Contains((food.FoodID, normalizedName)))
                {
                    continue;
                }

                if (!ingredientByName.TryGetValue(normalizedName, out var ingredient))
                {
                    ingredient = new Ingredient
                    {
                        IngredientName = parsed.Name,
                        Unit = "g",
                        CreatedAt = DateTime.UtcNow
                    };
                    await _ingredientRepository.AddAsync(ingredient, cancellationToken);
                    ingredients.Add(ingredient);
                    ingredientByName[normalizedName] = ingredient;
                    newIngredientCount++;
                }

                pendingLinks.Add((food.FoodID, ingredient, parsed));
                addedToFood = true;
            }

            if (addedToFood)
            {
                updatedFoodCount++;
            }
        }

        if (newIngredientCount > 0)
        {
            await _ingredientRepository.SaveChangesAsync(cancellationToken);
        }

        var newLinks = pendingLinks.Select(pending => new FoodIngredient
        {
            FoodID = pending.FoodID,
            IngredientID = pending.Ingredient.IngredientID,
            Quantity = pending.Parsed.Quantity,
            Unit = pending.Parsed.Unit
        }).ToList();

        if (newLinks.Count > 0)
        {
            await _foodIngredientRepository.AddRangeAsync(newLinks, cancellationToken);
        }

        if (newLinks.Count > 0)
        {
            await _foodRepository.SaveChangesAsync(cancellationToken);
            await RecalculateFoodsUsingIngredientsAsync(
                newLinks.Select(link => link.IngredientID).Distinct().ToList(),
                cancellationToken);
        }

        return new FoodResultDto
        {
            Success = true,
            Message = $"Parsed descriptions for {foods.Count} food(s); added {newIngredientCount} ingredient(s) and {newLinks.Count} food-ingredient link(s) across {updatedFoodCount} food(s). Existing calories were preserved unless every ingredient has a measured quantity and kcal/100 g value in Ingredients."
        };
    }

    // function UpdateCookingInstructionsAsync - Admin: Update cooking time, difficulty and description
    public async Task<FoodResultDto> UpdateCookingInstructionsAsync(
        int foodId,
        int? cookingTime,
        string? difficulty,
        string? description,
        CancellationToken cancellationToken = default)
    {
        var food = await _foodRepository.GetByIdAsync(foodId, cancellationToken);
        if (food is null)
        {
            return Fail("Food was not found.");
        }

        food.CookingTime = cookingTime;
        food.Difficulty = difficulty?.Trim();
        food.Description = description?.Trim();
        food.UpdatedAt = DateTime.UtcNow;

        _foodRepository.Update(food);
        await _foodRepository.SaveChangesAsync(cancellationToken);

        var categories = await _categoryRepository.GetAllAsync(cancellationToken);
        var catDict = categories.ToDictionary(c => c.CategoryID, c => c.CategoryName);

        return new FoodResultDto
        {
            Success = true,
            Message = "Cooking preparation and instructions updated successfully.",
            Data = MapToDto(food, catDict)
        };
    }

    // function GetCategoriesAsync - Admin: View all food categories
    public async Task<FoodResultDto> GetCategoriesAsync(CancellationToken cancellationToken = default)
    {
        var categories = await _categoryRepository.GetAllAsync(cancellationToken);
        var list = categories.Select(c => new FoodCategoryDto
        {
            CategoryID = c.CategoryID,
            CategoryName = c.CategoryName,
            Description = c.Description,
            CreatedAt = c.CreatedAt
        }).ToList();

        return new FoodResultDto
        {
            Success = true,
            Message = $"Retrieved {list.Count} category/categories.",
            Categories = list
        };
    }

    // function CreateCategoryAsync - Admin: Create new food category
    public async Task<FoodResultDto> CreateCategoryAsync(CreateFoodCategoryRequestDto request, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.CategoryName))
        {
            return Fail("Category name is required.");
        }

        var category = new FoodCategory
        {
            CategoryName = request.CategoryName.Trim(),
            Description = request.Description?.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        await _categoryRepository.AddAsync(category, cancellationToken);
        await _categoryRepository.SaveChangesAsync(cancellationToken);

        return new FoodResultDto
        {
            Success = true,
            Message = "Food category created successfully.",
            Category = new FoodCategoryDto
            {
                CategoryID = category.CategoryID,
                CategoryName = category.CategoryName,
                Description = category.Description,
                CreatedAt = category.CreatedAt
            }
        };
    }

    public async Task<FoodResultDto> UpdateCategoryAsync(
        int categoryId,
        CreateFoodCategoryRequestDto request,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.CategoryName))
        {
            return Fail("Category name is required.");
        }

        var category = await _categoryRepository.GetByIdAsync(categoryId, cancellationToken);
        if (category is null)
        {
            return Fail("Category was not found.");
        }

        category.CategoryName = request.CategoryName.Trim();
        category.Description = request.Description?.Trim();
        _categoryRepository.Update(category);
        await _categoryRepository.SaveChangesAsync(cancellationToken);

        return new FoodResultDto
        {
            Success = true,
            Message = "Food category updated successfully.",
            Category = new FoodCategoryDto
            {
                CategoryID = category.CategoryID,
                CategoryName = category.CategoryName,
                Description = category.Description,
                CreatedAt = category.CreatedAt
            }
        };
    }

    // function DeleteCategoryAsync - Admin: Delete food category
    public async Task<FoodResultDto> DeleteCategoryAsync(int categoryId, CancellationToken cancellationToken = default)
    {
        var category = await _categoryRepository.GetByIdAsync(categoryId, cancellationToken);
        if (category is null)
        {
            return Fail("Category was not found.");
        }

        var hasFoods = await _foodRepository.AnyAsync(f => f.CategoryID == categoryId, cancellationToken);
        if (hasFoods)
        {
            return Fail("Cannot delete category because it contains food items.");
        }

        _categoryRepository.Remove(category);
        await _categoryRepository.SaveChangesAsync(cancellationToken);

        return new FoodResultDto
        {
            Success = true,
            Message = "Food category deleted successfully."
        };
    }

    // function ManageSuitableDietTypesAsync - Admin: Tag food with suitable diet types
    public async Task<FoodResultDto> ManageSuitableDietTypesAsync(int foodId, string dietTypes, CancellationToken cancellationToken = default)
    {
        var food = await _foodRepository.GetByIdAsync(foodId, cancellationToken);
        if (food is null)
        {
            return Fail("Food was not found.");
        }

        var currentDesc = food.Description ?? string.Empty;
        food.Description = $"{currentDesc} [Diet: {dietTypes}]".Trim();
        food.UpdatedAt = DateTime.UtcNow;

        _foodRepository.Update(food);
        await _foodRepository.SaveChangesAsync(cancellationToken);

        return new FoodResultDto
        {
            Success = true,
            Message = $"Diet types updated for '{food.FoodName}'."
        };
    }

    // function ManageHealthGoalsAsync - Admin: Tag food with suitable health goals
    public async Task<FoodResultDto> ManageHealthGoalsAsync(int foodId, string healthGoals, CancellationToken cancellationToken = default)
    {
        var food = await _foodRepository.GetByIdAsync(foodId, cancellationToken);
        if (food is null)
        {
            return Fail("Food was not found.");
        }

        var currentDesc = food.Description ?? string.Empty;
        food.Description = $"{currentDesc} [HealthGoal: {healthGoals}]".Trim();
        food.UpdatedAt = DateTime.UtcNow;

        _foodRepository.Update(food);
        await _foodRepository.SaveChangesAsync(cancellationToken);

        return new FoodResultDto
        {
            Success = true,
            Message = $"Health goals updated for '{food.FoodName}'."
        };
    }

    // function ManageReviewStatusAsync - Admin: Moderate food review visibility
    public async Task<FoodResultDto> ManageReviewStatusAsync(int reviewId, string status, CancellationToken cancellationToken = default)
    {
        var review = await _reviewRepository.GetByIdAsync(reviewId, cancellationToken);
        if (review is null)
        {
            return Fail("Review was not found.");
        }

        review.Status = status.Trim();
        review.UpdatedAt = DateTime.UtcNow;

        _reviewRepository.Update(review);
        await _reviewRepository.SaveChangesAsync(cancellationToken);

        return new FoodResultDto
        {
            Success = true,
            Message = $"Review status updated to '{review.Status}'."
        };
    }

    // function GetReportsAsync - Admin: View all food reports
    public async Task<FoodResultDto> GetReportsAsync(CancellationToken cancellationToken = default)
    {
        var reports = await _reportRepository.FindAsync(r => r.FoodID.HasValue, cancellationToken);
        var userIds = reports.Select(r => r.UserID).Distinct().ToList();
        var foodIds = reports.Select(r => r.FoodID!.Value).Distinct().ToList();

        var users = await _userRepository.FindAsync(u => userIds.Contains(u.UserID), cancellationToken);
        var userDict = users.ToDictionary(u => u.UserID, u => u.FullName);

        var foods = await _foodRepository.FindAsync(f => foodIds.Contains(f.FoodID), cancellationToken);
        var foodDict = foods.ToDictionary(f => f.FoodID, f => f.FoodName);

        var list = reports.Select(r => new FoodReportDto
        {
            ReportID = r.ReportID,
            UserID = r.UserID,
            UserName = userDict.TryGetValue(r.UserID, out var uName) ? uName : "Unknown",
            FoodID = r.FoodID,
            FoodName = r.FoodID.HasValue && foodDict.TryGetValue(r.FoodID.Value, out var fName) ? fName : "Unknown",
            Reason = r.Reason,
            Status = r.Status,
            AdminNote = r.AdminNote,
            CreatedAt = r.CreatedAt,
            ResolvedAt = r.ResolvedAt
        }).ToList();

        return new FoodResultDto
        {
            Success = true,
            Message = $"Retrieved {list.Count} food report(s).",
            Reports = list
        };
    }

    // function ResolveReportAsync - Admin: Handle and resolve food report
    public async Task<FoodResultDto> ResolveReportAsync(
        int reportId,
        ResolveFoodReportRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var report = await _reportRepository.GetByIdAsync(reportId, cancellationToken);
        if (report is null)
        {
            return Fail("Report was not found.");
        }

        report.Status = request.Status.Trim();
        report.AdminNote = request.AdminNote?.Trim();
        report.ResolvedAt = DateTime.UtcNow;

        _reportRepository.Update(report);
        await _reportRepository.SaveChangesAsync(cancellationToken);

        return new FoodResultDto
        {
            Success = true,
            Message = $"Food report marked as '{report.Status}'."
        };
    }

    // =========================================================================
    // PRIVATE HELPERS
    // =========================================================================

    private static FoodDto MapToDto(Food food, IReadOnlyDictionary<int, string> catDict)
    {
        return new FoodDto
        {
            FoodID = food.FoodID,
            CategoryID = food.CategoryID,
            CategoryName = catDict.TryGetValue(food.CategoryID, out var name) ? name : "Unknown",
            FoodName = food.FoodName,
            Description = food.Description,
            Calories = food.Calories,
            Protein = food.Protein,
            Carb = food.Carb,
            Fat = food.Fat,
            Fiber = food.Fiber,
            VitaminA = food.VitaminA,
            VitaminC = food.VitaminC,
            VitaminD = food.VitaminD,
            Calcium = food.Calcium,
            Iron = food.Iron,
            Zinc = food.Zinc,
            Magnesium = food.Magnesium,
            Image = food.Image,
            CookingTime = food.CookingTime,
            Difficulty = food.Difficulty,
            IsActive = food.IsActive,
            CreatedAt = food.CreatedAt,
            UpdatedAt = food.UpdatedAt
        };
    }

    private static FoodResultDto Fail(string message)
    {
        return new FoodResultDto
        {
            Success = false,
            Message = message
        };
    }
}
