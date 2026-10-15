using Poo_HMS.Application.Goals.DTOs;
namespace Poo_HMS.Application.Goals.Interfaces;

public interface IGoalService
{
    /// <summary>
    /// Calculate suggestions (calories, water, macros, expected weekly change) based on user's health profile and requested target.
    /// Stateless — does not persist.
    /// </summary>
    Task<GoalResultDto> SuggestGoalsAsync(GoalRequestDto request, CancellationToken cancellationToken = default);
}