using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Repositories.Interfaces;

public interface IWorkoutDetailRepository : IRepository<WorkoutDetail>
{
    Task<IReadOnlyList<WorkoutDetail>> GetByWorkoutIdAsync(int workoutId, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<WorkoutDetail>> GetByExerciseIdAsync(int exerciseId, CancellationToken cancellationToken = default);
}
