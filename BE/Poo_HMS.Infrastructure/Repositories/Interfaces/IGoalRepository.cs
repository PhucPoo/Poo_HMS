using Poo_HMS.Domain.Entities;

namespace Poo_HMS.Infrastructure.Repositories.Interfaces;

public interface IGoalRepository : IRepository<Goal>
{
    Task<Goal?> GetByNameAsync(string goalName, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<UserGoal>> GetUserGoalsByUserIdAsync(int userId, CancellationToken cancellationToken = default);

    Task<UserGoal?> GetActiveUserGoalByUserIdAsync(int userId, CancellationToken cancellationToken = default);
}
