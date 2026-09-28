using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Repositories.Interfaces;

public interface IWorkoutRepository : IRepository<Workout>
{
    Task<IReadOnlyList<Workout>> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default);

    Task<Workout?> GetByUserAndDateAsync(int userId, DateOnly workoutDate, CancellationToken cancellationToken = default);

    Task<Workout?> GetWithDetailsAsync(int workoutId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Workout>> GetByUserAndDateRangeAsync(
        int userId,
        DateOnly fromDate,
        DateOnly toDate,
        CancellationToken cancellationToken = default);
}
