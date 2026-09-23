using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Repositories.Interfaces;

public interface IExerciseRepository : IRepository<Exercise>
{
    Task<Exercise?> GetByNameAsync(string exerciseName, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Exercise>> SearchByNameAsync(string keyword, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Exercise>> GetByMuscleGroupAsync(string muscleGroup, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Exercise>> GetActiveAsync(CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Exercise>> GetFilteredAsync(
        string? query = null,
        string? muscleGroup = null,
        string? difficulty = null,
        decimal? minCaloriesPerMinute = null,
        decimal? maxCaloriesPerMinute = null,
        CancellationToken cancellationToken = default);
}
