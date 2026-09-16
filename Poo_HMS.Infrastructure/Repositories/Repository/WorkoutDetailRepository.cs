using Microsoft.EntityFrameworkCore;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Persistence;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Infrastructure.Repositories.Repository;

public class WorkoutDetailRepository : Repository<WorkoutDetail>, IWorkoutDetailRepository
{
    public WorkoutDetailRepository(AppDbContext context)
        : base(context)
    {
    }

    // function GetByWorkoutIdAsync - Load all items of a workout with exercise details
    public async Task<IReadOnlyList<WorkoutDetail>> GetByWorkoutIdAsync(int workoutId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Include(d => d.Exercise)
            .Where(d => d.WorkoutID == workoutId)
            .ToListAsync(cancellationToken);
    }

    // function GetByExerciseIdAsync - Load workout items that use a specific exercise
    public async Task<IReadOnlyList<WorkoutDetail>> GetByExerciseIdAsync(int exerciseId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Include(d => d.Exercise)
            .Where(d => d.ExerciseID == exerciseId)
            .ToListAsync(cancellationToken);
    }
}
