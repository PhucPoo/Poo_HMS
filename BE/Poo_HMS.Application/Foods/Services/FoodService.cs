using Poo_HMS.Application.Foods.DTOs;
using Poo_HMS.Application.Foods.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.Foods.Services;

public class FoodService : IFoodService
{
    private readonly IFoodRepository _foodRepository;
    private readonly IRepository<FoodCategory> _categoryRepository;
    private readonly IRepository<FoodIngredient> _foodIngredientRepository;
    private readonly IRepository<Ingredient> _ingredientRepository;
    private readonly IRepository<FavoriteFood> _favoriteFoodRepository;
    private readonly IRepository<Review> _reviewRepository;
    private readonly IRepository<Report> _reportRepository;
    private readonly IRepository<Recommendation> _recommendationRepository;
    private readonly IHealthProfileRepository _healthProfileRepository;
    private readonly IUserRepository _userRepository;

    public FoodService(
        IFoodRepository foodRepository,
        IRepository<FoodCategory> categoryRepository,
        IRepository<FoodIngredient> foodIngredientRepository,
        IRepository<Ingredient> ingredientRepository,
        IRepository<FavoriteFood> favoriteFoodRepository,
        IRepository<Review> reviewRepository,
        IRepository<Report> reportRepository,
        IRepository<Recommendation> recommendationRepository,
        IHealthProfileRepository healthProfileRepository,
        IUserRepository userRepository)
    {
        _foodRepository = foodRepository;
        _categoryRepository = categoryRepository;
        _foodIngredientRepository = foodIngredientRepository;
        _ingredientRepository = ingredientRepository;
        _favoriteFoodRepository = favoriteFoodRepository;
        _reviewRepository = reviewRepository;
        _reportRepository = reportRepository;
        _recommendationRepository = recommendationRepository;
        _healthProfileRepository = healthProfileRepository;
        _userRepository = userRepository;
    }

    // function GetFoodsAsync - Get active food list
    public async Task<FoodResultDto> GetFoodsAsync(
        int? page = null,
        int? pageSize = null,
        CancellationToken cancellationToken = default)
    {
        var categories = await _categoryRepository.GetAllAsync(cancellationToken);
        var catDict = categories.ToDictionary(c => c.CategoryID, c => c.CategoryName);

        if (page.HasValue || pageSize.HasValue)
        {
            var pageNumber = Math.Max(page ?? 1, 1);
            var size = Math.Clamp(pageSize ?? 20, 1, 100);
            var (foods, totalCount) = await _foodRepository.GetPageAsync(
                food => food.IsActive,
                pageNumber,
                size,
                cancellationToken);

            return new FoodResultDto
            {
                Success = true,
                Message = $"Retrieved {foods.Count} of {totalCount} active food(s).",
                Foods = foods.Select(food => MapToDto(food, catDict)).ToList(),
                PageNumber = pageNumber,
                PageSize = size,
                TotalCount = totalCount,
                TotalPages = (int)Math.Ceiling(totalCount / (double)size)
            };
        }

        var allFoods = await _foodRepository.GetActiveAsync(cancellationToken);
        return new FoodResultDto
        {
            Success = true,
            Message = $"Retrieved {allFoods.Count} active food(s).",
            Foods = allFoods.Select(food => MapToDto(food, catDict)).ToList()
        };
    }

    // function GetFoodDetailAsync - View food detail by ID
    public async Task<FoodResultDto> GetFoodDetailAsync(
        int foodId,
        int? currentUserId = null,
        CancellationToken cancellationToken = default)
    {
        var food = await _foodRepository.GetByIdAsync(foodId, cancellationToken);
        if (food is null || !food.IsActive)
        {
            return Fail("Food was not found or is currently inactive.");
        }

        var category = await _categoryRepository.GetByIdAsync(food.CategoryID, cancellationToken);
        var foodIngredients = await _foodIngredientRepository.FindAsync(fi => fi.FoodID == foodId, cancellationToken);
        var ingredientIds = foodIngredients.Select(fi => fi.IngredientID).ToList();
        var ingredients = await _ingredientRepository.FindAsync(i => ingredientIds.Contains(i.IngredientID), cancellationToken);
        var ingDict = ingredients.ToDictionary(i => i.IngredientID, i => i.IngredientName);

        var ingredientDtos = foodIngredients.Select(fi => new FoodIngredientDto
        {
            FoodIngredientID = fi.FoodIngredientID,
            FoodID = fi.FoodID,
            IngredientID = fi.IngredientID,
            IngredientName = ingDict.TryGetValue(fi.IngredientID, out var name) ? name : "Unknown",
            Quantity = fi.Quantity,
            Unit = fi.Unit
        }).ToList();

        var reviews = await _reviewRepository.FindAsync(r => r.FoodID == foodId && r.Status == "Visible", cancellationToken);
        var isFavorite = false;
        if (currentUserId.HasValue)
        {
            isFavorite = await _favoriteFoodRepository.AnyAsync(f => f.UserID == currentUserId.Value && f.FoodID == foodId, cancellationToken);
        }

        var averageRating = reviews.Count > 0 ? (decimal)reviews.Average(r => r.Rating) : 0;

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
            Ingredients = ingredientDtos,
            AverageRating = Math.Round(averageRating, 1),
            ReviewCount = reviews.Count,
            IsFavorite = isFavorite
        };

        return new FoodResultDto
        {
            Success = true,
            Message = "Food details retrieved successfully.",
            FoodDetail = detail
        };
    }

    // function SearchFoodsAsync - Search foods by keyword
    public async Task<FoodResultDto> SearchFoodsAsync(string keyword, CancellationToken cancellationToken = default)
    {
        var foods = await _foodRepository.GetActiveAsync(cancellationToken);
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

    // function FilterByCategoryAsync - Filter foods by category
    public async Task<FoodResultDto> FilterByCategoryAsync(int categoryId, CancellationToken cancellationToken = default)
    {
        var foods = await _foodRepository.FindAsync(f => f.CategoryID == categoryId && f.IsActive, cancellationToken);
        var categories = await _categoryRepository.GetAllAsync(cancellationToken);
        var catDict = categories.ToDictionary(c => c.CategoryID, c => c.CategoryName);

        return new FoodResultDto
        {
            Success = true,
            Message = $"Filtered {foods.Count} food(s) in category #{categoryId}.",
            Foods = foods.Select(f => MapToDto(f, catDict)).ToList()
        };
    }

    // function FilterByMealTypeAsync - Filter foods by meal type (Breakfast, Lunch, Dinner, Snack)
    public async Task<FoodResultDto> FilterByMealTypeAsync(string mealType, CancellationToken cancellationToken = default)
    {
        var foods = await _foodRepository.GetActiveAsync(cancellationToken);
        var categories = await _categoryRepository.GetAllAsync(cancellationToken);
        var catDict = categories.ToDictionary(c => c.CategoryID, c => c.CategoryName);

        var kw = mealType.Trim();
        var filtered = foods
            .Where(f =>
                (catDict.TryGetValue(f.CategoryID, out var cat) && cat.Contains(kw, StringComparison.OrdinalIgnoreCase)) ||
                (!string.IsNullOrEmpty(f.Description) && f.Description.Contains(kw, StringComparison.OrdinalIgnoreCase)))
            .Select(f => MapToDto(f, catDict))
            .ToList();

        return new FoodResultDto
        {
            Success = true,
            Message = $"Found {filtered.Count} food(s) for meal type '{kw}'.",
            Foods = filtered
        };
    }

    // function FilterByCaloriesAsync - Filter foods by calorie range
    public async Task<FoodResultDto> FilterByCaloriesAsync(
        decimal minCalories,
        decimal maxCalories,
        CancellationToken cancellationToken = default)
    {
        var foods = await _foodRepository.FindAsync(
            f => f.IsActive && f.Calories >= minCalories && f.Calories <= maxCalories,
            cancellationToken);

        var categories = await _categoryRepository.GetAllAsync(cancellationToken);
        var catDict = categories.ToDictionary(c => c.CategoryID, c => c.CategoryName);

        return new FoodResultDto
        {
            Success = true,
            Message = $"Found {foods.Count} food(s) between {minCalories} and {maxCalories} kcal.",
            Foods = foods.Select(f => MapToDto(f, catDict)).ToList()
        };
    }

    // function FilterByNutritionAsync - Filter foods by macronutrient criteria
    public async Task<FoodResultDto> FilterByNutritionAsync(
        decimal? minProtein,
        decimal? maxCarb,
        decimal? maxFat,
        CancellationToken cancellationToken = default)
    {
        var foods = await _foodRepository.GetActiveAsync(cancellationToken);
        var query = foods.AsEnumerable();

        if (minProtein.HasValue)
        {
            query = query.Where(f => f.Protein >= minProtein.Value);
        }

        if (maxCarb.HasValue)
        {
            query = query.Where(f => f.Carb <= maxCarb.Value);
        }

        if (maxFat.HasValue)
        {
            query = query.Where(f => f.Fat <= maxFat.Value);
        }

        var categories = await _categoryRepository.GetAllAsync(cancellationToken);
        var catDict = categories.ToDictionary(c => c.CategoryID, c => c.CategoryName);

        var filtered = query.Select(f => MapToDto(f, catDict)).ToList();
        return new FoodResultDto
        {
            Success = true,
            Message = $"Found {filtered.Count} food(s) matching nutrition criteria.",
            Foods = filtered
        };
    }

    // function FilterByHealthGoalAsync - Filter foods by health goal
    public async Task<FoodResultDto> FilterByHealthGoalAsync(string healthGoal, CancellationToken cancellationToken = default)
    {
        var foods = await _foodRepository.GetActiveAsync(cancellationToken);
        var goal = healthGoal.Trim().ToLowerInvariant();

        var query = goal switch
        {
            "weightloss" or "giamcan" => foods.Where(f => f.Calories <= 500 && f.Protein >= 15),
            "musclegain" or "tangco" => foods.Where(f => f.Protein >= 25 && f.Calories >= 400),
            "maintenance" or "duytrisan" => foods.Where(f => f.Calories >= 300 && f.Calories <= 700),
            "lowcarb" => foods.Where(f => f.Carb <= 20),
            _ => foods.Where(f => !string.IsNullOrEmpty(f.Description) && f.Description.Contains(goal, StringComparison.OrdinalIgnoreCase))
        };

        var categories = await _categoryRepository.GetAllAsync(cancellationToken);
        var catDict = categories.ToDictionary(c => c.CategoryID, c => c.CategoryName);

        var filtered = query.Select(f => MapToDto(f, catDict)).ToList();
        return new FoodResultDto
        {
            Success = true,
            Message = $"Found {filtered.Count} food(s) for health goal '{healthGoal}'.",
            Foods = filtered
        };
    }

    // function FilterByDietTypeAsync - Filter foods by diet type
    public async Task<FoodResultDto> FilterByDietTypeAsync(string dietType, CancellationToken cancellationToken = default)
    {
        var foods = await _foodRepository.GetActiveAsync(cancellationToken);
        var diet = dietType.Trim().ToLowerInvariant();

        var query = diet switch
        {
            "keto" => foods.Where(f => f.Carb <= 15 && f.Fat >= 20),
            "highprotein" => foods.Where(f => f.Protein >= 30),
            "lowfat" => foods.Where(f => f.Fat <= 10),
            "vegan" or "vegetarian" => foods.Where(f => !string.IsNullOrEmpty(f.Description) && (f.Description.Contains("vegan", StringComparison.OrdinalIgnoreCase) || f.Description.Contains("chay", StringComparison.OrdinalIgnoreCase))),
            _ => foods.Where(f => !string.IsNullOrEmpty(f.Description) && f.Description.Contains(diet, StringComparison.OrdinalIgnoreCase))
        };

        var categories = await _categoryRepository.GetAllAsync(cancellationToken);
        var catDict = categories.ToDictionary(c => c.CategoryID, c => c.CategoryName);

        var filtered = query.Select(f => MapToDto(f, catDict)).ToList();
        return new FoodResultDto
        {
            Success = true,
            Message = $"Found {filtered.Count} food(s) for diet type '{dietType}'.",
            Foods = filtered
        };
    }

    // function FilterFoodsAsync - Comprehensive food filtering
    public async Task<FoodResultDto> FilterFoodsAsync(FoodFilterDto filter, CancellationToken cancellationToken = default)
    {
        var foods = await _foodRepository.GetActiveAsync(cancellationToken);
        var query = foods.AsEnumerable();

        if (!string.IsNullOrWhiteSpace(filter.Keyword))
        {
            var kw = filter.Keyword.Trim();
            query = query.Where(f =>
                f.FoodName.Contains(kw, StringComparison.OrdinalIgnoreCase) ||
                (!string.IsNullOrEmpty(f.Description) && f.Description.Contains(kw, StringComparison.OrdinalIgnoreCase)));
        }

        if (filter.CategoryID.HasValue)
        {
            query = query.Where(f => f.CategoryID == filter.CategoryID.Value);
        }

        if (filter.MinCalories.HasValue)
        {
            query = query.Where(f => f.Calories >= filter.MinCalories.Value);
        }

        if (filter.MaxCalories.HasValue)
        {
            query = query.Where(f => f.Calories <= filter.MaxCalories.Value);
        }

        if (filter.MinProtein.HasValue)
        {
            query = query.Where(f => f.Protein >= filter.MinProtein.Value);
        }

        if (filter.MaxProtein.HasValue)
        {
            query = query.Where(f => f.Protein <= filter.MaxProtein.Value);
        }

        if (filter.MinCarb.HasValue)
        {
            query = query.Where(f => f.Carb >= filter.MinCarb.Value);
        }

        if (filter.MaxCarb.HasValue)
        {
            query = query.Where(f => f.Carb <= filter.MaxCarb.Value);
        }

        if (filter.MinFat.HasValue)
        {
            query = query.Where(f => f.Fat >= filter.MinFat.Value);
        }

        if (filter.MaxFat.HasValue)
        {
            query = query.Where(f => f.Fat <= filter.MaxFat.Value);
        }

        if (!string.IsNullOrWhiteSpace(filter.Difficulty))
        {
            query = query.Where(f => string.Equals(f.Difficulty, filter.Difficulty.Trim(), StringComparison.OrdinalIgnoreCase));
        }

        if (filter.MaxCookingTime.HasValue)
        {
            query = query.Where(f => f.CookingTime.HasValue && f.CookingTime.Value <= filter.MaxCookingTime.Value);
        }

        var categories = await _categoryRepository.GetAllAsync(cancellationToken);
        var catDict = categories.ToDictionary(c => c.CategoryID, c => c.CategoryName);

        var filtered = query.Select(f => MapToDto(f, catDict)).ToList();
        return new FoodResultDto
        {
            Success = true,
            Message = $"Filtered {filtered.Count} food(s).",
            Foods = filtered
        };
    }

    // function GetNutritionInfoAsync - View nutritional information of food
    public async Task<FoodResultDto> GetNutritionInfoAsync(int foodId, CancellationToken cancellationToken = default)
    {
        var food = await _foodRepository.GetByIdAsync(foodId, cancellationToken);
        if (food is null)
        {
            return Fail("Food was not found.");
        }

        var nutrition = new FoodNutritionDto
        {
            FoodID = food.FoodID,
            FoodName = food.FoodName,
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
            Magnesium = food.Magnesium
        };

        return new FoodResultDto
        {
            Success = true,
            Message = "Nutritional information retrieved successfully.",
            Nutrition = nutrition
        };
    }

    // function GetIngredientsAsync - View ingredients of food
    public async Task<FoodResultDto> GetIngredientsAsync(int foodId, CancellationToken cancellationToken = default)
    {
        var food = await _foodRepository.GetByIdAsync(foodId, cancellationToken);
        if (food is null)
        {
            return Fail("Food was not found.");
        }

        var foodIngredients = await _foodIngredientRepository.FindAsync(fi => fi.FoodID == foodId, cancellationToken);
        var ingredientIds = foodIngredients.Select(fi => fi.IngredientID).ToList();
        var ingredients = await _ingredientRepository.FindAsync(i => ingredientIds.Contains(i.IngredientID), cancellationToken);
        var ingDict = ingredients.ToDictionary(i => i.IngredientID, i => i.IngredientName);

        var list = foodIngredients.Select(fi => new FoodIngredientDto
        {
            FoodIngredientID = fi.FoodIngredientID,
            FoodID = fi.FoodID,
            IngredientID = fi.IngredientID,
            IngredientName = ingDict.TryGetValue(fi.IngredientID, out var name) ? name : "Unknown",
            Quantity = fi.Quantity,
            Unit = fi.Unit
        }).ToList();

        return new FoodResultDto
        {
            Success = true,
            Message = $"Retrieved {list.Count} ingredient(s).",
            Ingredients = list
        };
    }

    // function GetCookingInfoAsync - View cooking preparation and instructions
    public async Task<FoodResultDto> GetCookingInfoAsync(int foodId, CancellationToken cancellationToken = default)
    {
        var food = await _foodRepository.GetByIdAsync(foodId, cancellationToken);
        if (food is null)
        {
            return Fail("Food was not found.");
        }

        var foodIngredients = await _foodIngredientRepository.FindAsync(fi => fi.FoodID == foodId, cancellationToken);
        var ingredientIds = foodIngredients.Select(fi => fi.IngredientID).ToList();
        var ingredients = await _ingredientRepository.FindAsync(i => ingredientIds.Contains(i.IngredientID), cancellationToken);
        var ingDict = ingredients.ToDictionary(i => i.IngredientID, i => i.IngredientName);

        var list = foodIngredients.Select(fi => new FoodIngredientDto
        {
            FoodIngredientID = fi.FoodIngredientID,
            FoodID = fi.FoodID,
            IngredientID = fi.IngredientID,
            IngredientName = ingDict.TryGetValue(fi.IngredientID, out var name) ? name : "Unknown",
            Quantity = fi.Quantity,
            Unit = fi.Unit
        }).ToList();

        var cooking = new FoodCookingDto
        {
            FoodID = food.FoodID,
            FoodName = food.FoodName,
            CookingTime = food.CookingTime,
            Difficulty = food.Difficulty,
            Description = food.Description,
            Ingredients = list
        };

        return new FoodResultDto
        {
            Success = true,
            Message = "Cooking instructions retrieved successfully.",
            Cooking = cooking
        };
    }

    // function GetFoodsByHealthConditionAsync - View foods suitable for user health condition
    public async Task<FoodResultDto> GetFoodsByHealthConditionAsync(int userId, CancellationToken cancellationToken = default)
    {
        var healthProfile = await _healthProfileRepository.GetByUserIdAsync(userId, cancellationToken);
        var foods = await _foodRepository.GetActiveAsync(cancellationToken);
        var categories = await _categoryRepository.GetAllAsync(cancellationToken);
        var catDict = categories.ToDictionary(c => c.CategoryID, c => c.CategoryName);

        if (healthProfile is null)
        {
            return new FoodResultDto
            {
                Success = true,
                Message = "No health profile found. Showing all active foods.",
                Foods = foods.Select(f => MapToDto(f, catDict)).ToList()
            };
        }

        var query = foods.AsEnumerable();
        if (healthProfile.BMI.HasValue && healthProfile.BMI.Value >= 25)
        {
            query = query.Where(f => f.Calories <= 550 && (f.Fiber ?? 0) >= 3);
        }
        else if (healthProfile.BMI.HasValue && healthProfile.BMI.Value < 18.5m)
        {
            query = query.Where(f => f.Calories >= 450 && f.Protein >= 20);
        }

        var list = query.Select(f => MapToDto(f, catDict)).ToList();
        return new FoodResultDto
        {
            Success = true,
            Message = $"Found {list.Count} food(s) suitable for your health profile.",
            Foods = list
        };
    }

    // function GetRecommendedFoodsAsync - View system recommended foods for user
    public async Task<FoodResultDto> GetRecommendedFoodsAsync(int userId, CancellationToken cancellationToken = default)
    {
        var recommendations = await _recommendationRepository.FindAsync(
            r => r.UserID == userId && r.Type == "Food" && r.FoodID.HasValue,
            cancellationToken);

        var categories = await _categoryRepository.GetAllAsync(cancellationToken);
        var catDict = categories.ToDictionary(c => c.CategoryID, c => c.CategoryName);

        if (recommendations.Count > 0)
        {
            var foodIds = recommendations.Select(r => r.FoodID!.Value).ToList();
            var foods = await _foodRepository.FindAsync(f => foodIds.Contains(f.FoodID) && f.IsActive, cancellationToken);
            return new FoodResultDto
            {
                Success = true,
                Message = $"Retrieved {foods.Count} recommended food(s).",
                Foods = foods.Select(f => MapToDto(f, catDict)).ToList()
            };
        }

        var defaultFoods = await _foodRepository.GetActiveAsync(cancellationToken);
        return new FoodResultDto
        {
            Success = true,
            Message = "Retrieved popular recommended food(s).",
            Foods = defaultFoods.Take(10).Select(f => MapToDto(f, catDict)).ToList()
        };
    }

    // function AddFavoriteFoodAsync - Add food to user favorite list
    public async Task<FoodResultDto> AddFavoriteFoodAsync(int userId, int foodId, CancellationToken cancellationToken = default)
    {
        var food = await _foodRepository.GetByIdAsync(foodId, cancellationToken);
        if (food is null || !food.IsActive)
        {
            return Fail("Food was not found.");
        }

        var exists = await _favoriteFoodRepository.AnyAsync(
            f => f.UserID == userId && f.FoodID == foodId,
            cancellationToken);

        if (exists)
        {
            return new FoodResultDto
            {
                Success = true,
                Message = "Food is already in your favorite list."
            };
        }

        await _favoriteFoodRepository.AddAsync(new FavoriteFood
        {
            UserID = userId,
            FoodID = foodId,
            CreatedAt = DateTime.UtcNow
        }, cancellationToken);

        await _favoriteFoodRepository.SaveChangesAsync(cancellationToken);

        return new FoodResultDto
        {
            Success = true,
            Message = $"'{food.FoodName}' added to your favorite list."
        };
    }

    // function RemoveFavoriteFoodAsync - Remove food from user favorite list
    public async Task<FoodResultDto> RemoveFavoriteFoodAsync(int userId, int foodId, CancellationToken cancellationToken = default)
    {
        var favorite = await _favoriteFoodRepository.FirstOrDefaultAsync(
            f => f.UserID == userId && f.FoodID == foodId,
            cancellationToken);

        if (favorite is null)
        {
            return Fail("Food was not found in your favorite list.");
        }

        _favoriteFoodRepository.Remove(favorite);
        await _favoriteFoodRepository.SaveChangesAsync(cancellationToken);

        return new FoodResultDto
        {
            Success = true,
            Message = "Food removed from your favorite list."
        };
    }

    // function GetFavoriteFoodsAsync - Get user favorite food list
    public async Task<FoodResultDto> GetFavoriteFoodsAsync(int userId, CancellationToken cancellationToken = default)
    {
        var favorites = await _favoriteFoodRepository.FindAsync(f => f.UserID == userId && f.FoodID != null, cancellationToken);
        var foodIds = favorites.Select(f => f.FoodID!.Value).ToList();

        var foods = await _foodRepository.FindAsync(f => foodIds.Contains(f.FoodID) && f.IsActive, cancellationToken);
        var categories = await _categoryRepository.GetAllAsync(cancellationToken);
        var catDict = categories.ToDictionary(c => c.CategoryID, c => c.CategoryName);

        return new FoodResultDto
        {
            Success = true,
            Message = $"Retrieved {foods.Count} favorite food(s).",
            Foods = foods.Select(f => MapToDto(f, catDict)).ToList()
        };
    }

    // function AddReviewAsync - Submit review and rating for food
    public async Task<FoodResultDto> AddReviewAsync(
        int userId,
        int foodId,
        AddFoodReviewRequestDto request,
        CancellationToken cancellationToken = default)
    {
        if (request.Rating < 1 || request.Rating > 5)
        {
            return Fail("Rating must be between 1 and 5.");
        }

        var food = await _foodRepository.GetByIdAsync(foodId, cancellationToken);
        if (food is null || !food.IsActive)
        {
            return Fail("Food was not found.");
        }

        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        var review = new Review
        {
            UserID = userId,
            FoodID = foodId,
            Rating = request.Rating,
            Comment = request.Comment?.Trim(),
            Status = "Visible",
            CreatedAt = DateTime.UtcNow
        };

        await _reviewRepository.AddAsync(review, cancellationToken);
        await _reviewRepository.SaveChangesAsync(cancellationToken);

        return new FoodResultDto
        {
            Success = true,
            Message = "Review submitted successfully.",
            Review = new FoodReviewDto
            {
                ReviewID = review.ReviewID,
                UserID = review.UserID,
                UserName = user.FullName,
                FoodID = review.FoodID,
                FoodName = food.FoodName,
                Rating = review.Rating,
                Comment = review.Comment,
                Status = review.Status,
                CreatedAt = review.CreatedAt
            }
        };
    }

    // function GetReviewsAsync - View reviews of food
    public async Task<FoodResultDto> GetReviewsAsync(int foodId, CancellationToken cancellationToken = default)
    {
        var food = await _foodRepository.GetByIdAsync(foodId, cancellationToken);
        if (food is null)
        {
            return Fail("Food was not found.");
        }

        var reviews = await _reviewRepository.FindAsync(r => r.FoodID == foodId && r.Status == "Visible", cancellationToken);
        var userIds = reviews.Select(r => r.UserID).Distinct().ToList();
        var users = await _userRepository.FindAsync(u => userIds.Contains(u.UserID), cancellationToken);
        var userDict = users.ToDictionary(u => u.UserID, u => u.FullName);

        var list = reviews.Select(r => new FoodReviewDto
        {
            ReviewID = r.ReviewID,
            UserID = r.UserID,
            UserName = userDict.TryGetValue(r.UserID, out var name) ? name : "Unknown",
            FoodID = r.FoodID,
            FoodName = food.FoodName,
            Rating = r.Rating,
            Comment = r.Comment,
            Status = r.Status,
            CreatedAt = r.CreatedAt,
            UpdatedAt = r.UpdatedAt
        }).ToList();

        return new FoodResultDto
        {
            Success = true,
            Message = $"Retrieved {list.Count} review(s).",
            Reviews = list
        };
    }

    // function ReportFoodAsync - Report inappropriate food information
    public async Task<FoodResultDto> ReportFoodAsync(
        int userId,
        int foodId,
        CreateFoodReportRequestDto request,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.Reason))
        {
            return Fail("Report reason is required.");
        }

        var food = await _foodRepository.GetByIdAsync(foodId, cancellationToken);
        if (food is null)
        {
            return Fail("Food was not found.");
        }

        var user = await _userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return Fail("User was not found.");
        }

        var report = new Report
        {
            UserID = userId,
            FoodID = foodId,
            Reason = request.Reason.Trim(),
            Status = "Pending",
            CreatedAt = DateTime.UtcNow
        };

        await _reportRepository.AddAsync(report, cancellationToken);
        await _reportRepository.SaveChangesAsync(cancellationToken);

        return new FoodResultDto
        {
            Success = true,
            Message = "Report submitted successfully. Our team will review it.",
            Report = new FoodReportDto
            {
                ReportID = report.ReportID,
                UserID = report.UserID,
                UserName = user.FullName,
                FoodID = report.FoodID,
                FoodName = food.FoodName,
                Reason = report.Reason,
                Status = report.Status,
                CreatedAt = report.CreatedAt
            }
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
