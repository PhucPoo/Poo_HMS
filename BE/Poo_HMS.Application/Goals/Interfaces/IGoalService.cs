using Poo_HMS.Application.Goals.DTOs;
namespace Poo_HMS.Application.Goals.Interfaces;

public interface IGoalService
{
    Task<UserGoalResultDto> GetAvailableGoalsAsync(CancellationToken cancellationToken = default);

    Task<UserGoalResultDto> GetUserGoalAsync(int userId, CancellationToken cancellationToken = default);

    Task<UserGoalResultDto> SaveUserGoalAsync(
        int userId,
        SaveUserGoalRequestDto request,
        CancellationToken cancellationToken = default);

    /// <summary>
    /// Calculate suggestions (calories, water, macros, expected weekly change) based on user's health profile and requested target.
    /// Stateless — does not persist.
    /// </summary>
    Task<GoalResultDto> SuggestGoalsAsync(GoalRequestDto request, CancellationToken cancellationToken = default);
}