using Microsoft.EntityFrameworkCore;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Persistence;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Infrastructure.Repositories.Repository;

public class ExerciseRepository : Repository<Exercise>, IExerciseRepository
{
    public ExerciseRepository(AppDbContext context)
        : base(context)
    {
    }

    // function GetByNameAsync - Find an exercise by exact name
    public async Task<Exercise?> GetByNameAsync(string exerciseName, CancellationToken cancellationToken = default)
    {
        return await _dbSet.FirstOrDefaultAsync(e => e.ExerciseName == exerciseName, cancellationToken);
    }

    // function SearchByNameAsync - Search active exercises whose name contains the keyword
    public async Task<IReadOnlyList<Exercise>> SearchByNameAsync(string keyword, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(e => e.IsActive && e.ExerciseName.Contains(keyword))
            .OrderBy(e => e.ExerciseName)
            .ToListAsync(cancellationToken);
    }

    // function GetByMuscleGroupAsync - Load active exercises in a muscle group
    public async Task<IReadOnlyList<Exercise>> GetByMuscleGroupAsync(string muscleGroup, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(e => e.MuscleGroup == muscleGroup && e.IsActive)
            .OrderBy(e => e.ExerciseName)
            .ToListAsync(cancellationToken);
    }

    // function GetActiveAsync - Load all active exercises
    public async Task<IReadOnlyList<Exercise>> GetActiveAsync(CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .AsNoTracking()
            .Where(e => e.IsActive)
            .OrderBy(e => e.ExerciseName)
            .ToListAsync(cancellationToken);
    }

    // function GetFilteredAsync - filter exercises by various criteria
    public async Task<IReadOnlyList<Exercise>> GetFilteredAsync(
        string? query = null,
        string? muscleGroup = null,
        string? difficulty = null,
        decimal? minCaloriesPerMinute = null,
        decimal? maxCaloriesPerMinute = null,
        CancellationToken cancellationToken = default)
    {
        var q = _dbSet.AsNoTracking().Where(e => e.IsActive);

        if (!string.IsNullOrWhiteSpace(query))
        {
            var kw = query.Trim();
            q = q.Where(e => e.ExerciseName.Contains(kw) || (e.Description != null && e.Description.Contains(kw)));
        }

        if (!string.IsNullOrWhiteSpace(muscleGroup))
        {
            q = q.Where(e => e.MuscleGroup == muscleGroup);
        }

        if (!string.IsNullOrWhiteSpace(difficulty))
        {
            q = q.Where(e => e.Difficulty == difficulty);
        }

        if (minCaloriesPerMinute.HasValue)
        {
            q = q.Where(e => e.CaloriesPerMinute >= minCaloriesPerMinute.Value);
        }

        if (maxCaloriesPerMinute.HasValue)
        {
            q = q.Where(e => e.CaloriesPerMinute <= maxCaloriesPerMinute.Value);
        }

        return await q.OrderBy(e => e.ExerciseName).ToListAsync(cancellationToken);
    }
}
