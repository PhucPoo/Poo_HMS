using Poo_HMS.Application.Admin.DTOs;

namespace Poo_HMS.Application.Admin.Interfaces;

public interface IAdminMealPlanService
{
    Task<AdminMealPlanResultDto> GetAllMealPlansAsync(string? keyword = null, string? status = null, CancellationToken cancellationToken = default);
    Task<AdminMealPlanResultDto> RemoveDuplicatePendingMealPlansAsync(CancellationToken cancellationToken = default);
    Task<AdminMealPlanResultDto> GetMealPlanDetailAsync(int mealPlanId, CancellationToken cancellationToken = default);
    Task<AdminMealPlanResultDto> ApproveMealPlanAsync(int mealPlanId, CancellationToken cancellationToken = default);
    Task<AdminMealPlanResultDto> RejectMealPlanAsync(int mealPlanId, string reason, CancellationToken cancellationToken = default);
    Task<AdminMealPlanResultDto> DeleteMealPlanAsync(int mealPlanId, CancellationToken cancellationToken = default);
}
