using Microsoft.EntityFrameworkCore;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Persistence;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Infrastructure.Repositories.Repository;

public class GoalRepository : Repository<Goal>, IGoalRepository
{
    public GoalRepository(AppDbContext context)
        : base(context)
    {
    }

    // function GetByNameAsync - Find a goal catalog item by name
    public async Task<Goal?> GetByNameAsync(string goalName, CancellationToken cancellationToken = default)
    {
        return await _dbSet.FirstOrDefaultAsync(g => g.GoalName == goalName, cancellationToken);
    }

    // function GetUserGoalsByUserIdAsync - Load all assigned goals of a user with goal details
    public async Task<IReadOnlyList<UserGoal>> GetUserGoalsByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _context.UserGoals
            .AsNoTracking()
            .Include(ug => ug.Goal)
            .Where(ug => ug.UserID == userId)
            .ToListAsync(cancellationToken);
    }

    // function GetActiveUserGoalByUserIdAsync - Load the current active goal of a user
    public async Task<UserGoal?> GetActiveUserGoalByUserIdAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _context.UserGoals
            .Include(ug => ug.Goal)
            .Where(ug => ug.UserID == userId && ug.Status == "Active")
            .OrderByDescending(ug => ug.StartDate)
            .FirstOrDefaultAsync(cancellationToken);
    }
}
