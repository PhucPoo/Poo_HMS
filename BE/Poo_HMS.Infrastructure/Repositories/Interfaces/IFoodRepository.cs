using System.Linq.Expressions;
using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Repositories.Interfaces;

public interface IFoodRepository : IRepository<Food>
{
    Task<Food?> GetByNameAsync(string foodName, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Food>> SearchByNameAsync(string keyword, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Food>> GetByCategoryIdAsync(int categoryId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Food>> GetActiveAsync(CancellationToken cancellationToken = default);

    Task<(IReadOnlyList<Food> Foods, int TotalCount)> GetPageAsync(
        Expression<Func<Food, bool>> predicate,
        int pageNumber,
        int pageSize,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Food>> SearchForChatAsync(
        decimal? minProtein,
        decimal? maxCalories,
        string? category,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Food>> GetActiveForRecommendationAsync(CancellationToken cancellationToken = default);

    Task<Food?> GetWithIngredientsAsync(int foodId, CancellationToken cancellationToken = default);

    Task<Food?> GetWithCategoryAsync(int foodId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Food>> GetActiveWithCategoryAsync(CancellationToken cancellationToken = default);

    Task<IReadOnlyList<FavoriteFood>> GetFavoritesByUserIdAsync(int userId, CancellationToken cancellationToken = default);
}
