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
