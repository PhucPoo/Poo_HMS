using Poo_HMS.Domain.Common;

namespace Poo_HMS.Domain.Entities;

public class Goal : BaseEntity
{
    public int GoalID { get; set; }
    public string GoalName { get; set; } = null!;
    public string? Description { get; set; }

    // Navigation
    public ICollection<UserGoal> UserGoals { get; set; } = new List<UserGoal>();
}
