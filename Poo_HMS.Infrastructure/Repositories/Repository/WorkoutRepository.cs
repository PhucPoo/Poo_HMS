using Microsoft.EntityFrameworkCore;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Persistence;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Infrastructure.Repositories.Repository;

public class WorkoutRepository : Repository<Workout>, IWorkoutRepository
{
    public WorkoutRepository(AppDbContext context)
        : base(context)
    {
    }

    // function GetByUserIdAsync - Load all workouts of a user ordered by date
    public async Task<IReadOnlyList<Workout>> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(w => w.UserID == userId)
            .OrderByDescending(w => w.WorkoutDate)
            .ToListAsync(cancellationToken);
    }

    // function GetByUserAndDateAsync - Find a workout of a user on a specific date
    public async Task<Workout?> GetByUserAndDateAsync(int userId, DateOnly workoutDate, CancellationToken cancellationToken = default)
    {
        return await _dbSet.FirstOrDefaultAsync(
            w => w.UserID == userId && w.WorkoutDate == workoutDate,
            cancellationToken);
    }

    // function GetWithDetailsAsync - Load a workout with its exercise items
    public async Task<Workout?> GetWithDetailsAsync(int workoutId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(w => w.WorkoutDetails)
                .ThenInclude(d => d.Exercise)
            .FirstOrDefaultAsync(w => w.WorkoutID == workoutId, cancellationToken);
    }

    // function GetByUserAndDateRangeAsync - Load workouts of a user within a date range
    public async Task<IReadOnlyList<Workout>> GetByUserAndDateRangeAsync(
        int userId,
        DateOnly fromDate,
        DateOnly toDate,
        CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(w => w.UserID == userId && w.WorkoutDate >= fromDate && w.WorkoutDate <= toDate)
            .OrderBy(w => w.WorkoutDate)
            .ToListAsync(cancellationToken);
    }
}
