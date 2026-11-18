using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Persistence;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Infrastructure.Repositories.Repository;

public class FoodRepository : Repository<Food>, IFoodRepository
{
    public FoodRepository(AppDbContext context)
        : base(context)
    {
    }

    // function GetByNameAsync - Find a food item by exact name
    public async Task<Food?> GetByNameAsync(string foodName, CancellationToken cancellationToken = default)
    {
        return await _dbSet.FirstOrDefaultAsync(f => f.FoodName == foodName, cancellationToken);
    }

    // function SearchByNameAsync - Search active foods whose name contains the keyword
    public async Task<IReadOnlyList<Food>> SearchByNameAsync(string keyword, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(f => f.IsActive && f.FoodName.Contains(keyword))
            .OrderBy(f => f.FoodName)
            .ToListAsync(cancellationToken);
    }

    // function GetByCategoryIdAsync - Load active foods in a category
    public async Task<IReadOnlyList<Food>> GetByCategoryIdAsync(int categoryId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(f => f.CategoryID == categoryId && f.IsActive)
            .OrderBy(f => f.FoodName)
            .ToListAsync(cancellationToken);
    }

    // function GetActiveAsync - Load all active foods
    public async Task<IReadOnlyList<Food>> GetActiveAsync(CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(f => f.IsActive)
            .OrderBy(f => f.FoodName)
            .ToListAsync(cancellationToken);
    }

    public async Task<(IReadOnlyList<Food> Foods, int TotalCount)> GetPageAsync(
        Expression<Func<Food, bool>> predicate,
        int pageNumber,
        int pageSize,
        CancellationToken cancellationToken = default)
    {
        var query = _dbSet.AsNoTracking().Where(predicate);
        var totalCount = await query.CountAsync(cancellationToken);
        var skip = (int)Math.Min((long)(pageNumber - 1) * pageSize, int.MaxValue);
        var foods = await query
            .OrderBy(food => food.FoodName)
            .ThenBy(food => food.FoodID)
            .Skip(skip)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return (foods, totalCount);
    }

    public async Task<IReadOnlyList<Food>> SearchForChatAsync(
        string? category,
        CancellationToken cancellationToken = default)
    {
        var query = _dbSet
            .AsNoTracking()
            .Include(food => food.FoodCategory)
            .Where(food => food.IsActive);

        if (string.Equals(category, "Breakfast", StringComparison.OrdinalIgnoreCase))
        {
            query = query.Where(food =>
                food.FoodCategory.CategoryName.Contains("Breakfast") ||
                food.FoodCategory.CategoryName.Contains("Bữa sáng") ||
                food.FoodCategory.CategoryName.Contains("Bua sang"));
        }
        else if (string.Equals(category, "Lunch", StringComparison.OrdinalIgnoreCase))
        {
            query = query.Where(food =>
                food.FoodCategory.CategoryName.Contains("Lunch") ||
                food.FoodCategory.CategoryName.Contains("Bữa trưa") ||
                food.FoodCategory.CategoryName.Contains("Bua trua"));
        }
        else if (string.Equals(category, "Dinner", StringComparison.OrdinalIgnoreCase))
        {
            query = query.Where(food =>
                food.FoodCategory.CategoryName.Contains("Dinner") ||
                food.FoodCategory.CategoryName.Contains("Bữa tối") ||
                food.FoodCategory.CategoryName.Contains("Bua toi"));
        }
        else if (!string.IsNullOrWhiteSpace(category))
        {
            query = query.Where(food => food.FoodCategory.CategoryName.Contains(category));
        }

        return await query
            .Include(food => food.FoodIngredients)
                .ThenInclude(foodIngredient => foodIngredient.Ingredient)
            .AsSplitQuery()
            .OrderBy(food => food.FoodName)
            .Take(300)
            .ToListAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<Food>> GetActiveForRecommendationAsync(CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(f => f.IsActive)
            .Include(f => f.FoodCategory)
            .Include(f => f.FoodIngredients)
                .ThenInclude(fi => fi.Ingredient)
            .ToListAsync(cancellationToken);
    }

    // function GetWithIngredientsAsync - Load a food with its ingredients
    public async Task<Food?> GetWithIngredientsAsync(int foodId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(f => f.FoodIngredients)
                .ThenInclude(fi => fi.Ingredient)
            .Include(f => f.FoodCategory)
            .FirstOrDefaultAsync(f => f.FoodID == foodId, cancellationToken);
    }

    public async Task<Food?> GetWithCategoryAsync(int foodId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Include(food => food.FoodCategory)
            .FirstOrDefaultAsync(food => food.FoodID == foodId, cancellationToken);
    }

    public async Task<IReadOnlyList<Food>> GetActiveWithCategoryAsync(CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Include(food => food.FoodCategory)
            .Where(food => food.IsActive)
            .ToListAsync(cancellationToken);
    }

    // function GetFavoritesByUserIdAsync - Load favorite foods of a user with food details
    public async Task<IReadOnlyList<FavoriteFood>> GetFavoritesByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _context.FavoriteFoods
            .AsNoTracking()
            .Include(ff => ff.Food)
            .Where(ff => ff.UserID == userId)
            .ToListAsync(cancellationToken);
    }
}
