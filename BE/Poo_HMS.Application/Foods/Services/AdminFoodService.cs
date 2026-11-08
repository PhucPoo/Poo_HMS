using Poo_HMS.Application.Foods.DTOs;
using Poo_HMS.Application.Foods.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.Foods.Services;

public class AdminFoodService : IAdminFoodService
{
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

        var food = new Food
        {
            CategoryID = request.CategoryID,
            FoodName = request.FoodName.Trim(),
            Description = request.Description?.Trim(),
            Calories = request.Calories,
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

        if (request.Ingredients.Count > 0)
        {
            var foodIngredients = request.Ingredients.Select(i => new FoodIngredient
            {
                FoodID = food.FoodID,
                IngredientID = i.IngredientID,
                Quantity = i.Quantity,
                Unit = i.Unit?.Trim()
            }).ToList();

            await _foodIngredientRepository.AddRangeAsync(foodIngredients, cancellationToken);
            await _foodIngredientRepository.SaveChangesAsync(cancellationToken);
        }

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

        food.CategoryID = request.CategoryID;
        food.FoodName = request.FoodName.Trim();
        food.Description = request.Description?.Trim();
        food.Calories = request.Calories;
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

        if (request.Ingredients.Count > 0)
        {
            var existingIngredients = await _foodIngredientRepository.FindAsync(fi => fi.FoodID == foodId, cancellationToken);
            _foodIngredientRepository.RemoveRange(existingIngredients);

            var newIngredients = request.Ingredients.Select(i => new FoodIngredient
            {
                FoodID = foodId,
                IngredientID = i.IngredientID,
                Quantity = i.Quantity,
                Unit = i.Unit?.Trim()
            }).ToList();

            await _foodIngredientRepository.AddRangeAsync(newIngredients, cancellationToken);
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
        var ingredientNames = ingredients.ToDictionary(
            ingredient => ingredient.IngredientID,
            ingredient => ingredient.IngredientName);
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
                IngredientName = ingredientNames.TryGetValue(ingredient.IngredientID, out var name)
                    ? name
                    : "Unknown",
                Quantity = ingredient.Quantity,
                Unit = ingredient.Unit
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

        food.Calories = request.Calories;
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

        var existing = await _foodIngredientRepository.FindAsync(fi => fi.FoodID == foodId, cancellationToken);
        _foodIngredientRepository.RemoveRange(existing);

        if (request.Count > 0)
        {
            var newIngredients = request.Select(i => new FoodIngredient
            {
                FoodID = foodId,
                IngredientID = i.IngredientID,
                Quantity = i.Quantity,
                Unit = i.Unit?.Trim()
            }).ToList();

            await _foodIngredientRepository.AddRangeAsync(newIngredients, cancellationToken);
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
