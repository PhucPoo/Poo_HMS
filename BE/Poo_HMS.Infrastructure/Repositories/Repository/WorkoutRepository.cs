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

    public async Task<IReadOnlyList<Workout>> GetByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(w => w.UserID == userId)
            .OrderByDescending(w => w.WorkoutDate)
            .ToListAsync(cancellationToken);
    }

    public async Task<Workout?> GetByUserAndDateAsync(int userId, DateOnly workoutDate, CancellationToken cancellationToken = default)
    {
        return await _dbSet.FirstOrDefaultAsync(
            w => w.UserID == userId && w.WorkoutDate == workoutDate,
            cancellationToken);
    }

    public async Task<Workout?> GetWithDetailsAsync(int workoutId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Include(w => w.WorkoutDetails)
                .ThenInclude(d => d.Exercise)
            .FirstOrDefaultAsync(w => w.WorkoutID == workoutId, cancellationToken);
    }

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
