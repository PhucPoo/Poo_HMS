using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Poo_HMS.Application.Admin.DTOs;
using Poo_HMS.Application.Admin.Interfaces;

namespace Poo_HMS.API.Controllers;

[ApiController]
[Authorize(Roles = "Admin")]
[Route("api/admin/meal-plans")]
public class AdminMealPlanController : ControllerBase
{
    private readonly IAdminMealPlanService _adminMealPlanService;

    public AdminMealPlanController(IAdminMealPlanService adminMealPlanService)
    {
        _adminMealPlanService = adminMealPlanService;
    }

    private IActionResult HandleResult(AdminMealPlanResultDto result)
    {
        if (result.Success)
        {
            return Ok(result);
        }

        return result.Message?.Contains("not found", StringComparison.OrdinalIgnoreCase) == true
            ? NotFound(result)
            : BadRequest(result);
    }

    [HttpGet]
    public async Task<IActionResult> GetAllMealPlans(
        [FromQuery] string? keyword,
        [FromQuery] string? status,
        CancellationToken cancellationToken)
        => HandleResult(await _adminMealPlanService.GetAllMealPlansAsync(keyword, status, cancellationToken));

    [HttpPost("cleanup-pending-duplicates")]
    public async Task<IActionResult> RemoveDuplicatePendingMealPlans(CancellationToken cancellationToken)
        => HandleResult(await _adminMealPlanService.RemoveDuplicatePendingMealPlansAsync(cancellationToken));

    [HttpGet("{mealPlanId:int}")]
    public async Task<IActionResult> GetMealPlanDetail(int mealPlanId, CancellationToken cancellationToken)
        => HandleResult(await _adminMealPlanService.GetMealPlanDetailAsync(mealPlanId, cancellationToken));

    [HttpPatch("{mealPlanId:int}/approve")]
    public async Task<IActionResult> ApproveMealPlan(int mealPlanId, CancellationToken cancellationToken)
        => HandleResult(await _adminMealPlanService.ApproveMealPlanAsync(mealPlanId, cancellationToken));

    [HttpPatch("{mealPlanId:int}/reject")]
    public async Task<IActionResult> RejectMealPlan(
        int mealPlanId,
        [FromBody] RejectMealPlanRequest request,
        CancellationToken cancellationToken)
        => HandleResult(await _adminMealPlanService.RejectMealPlanAsync(mealPlanId, request.Reason, cancellationToken));

    [HttpDelete("{mealPlanId:int}")]
    public async Task<IActionResult> DeleteMealPlan(int mealPlanId, CancellationToken cancellationToken)
        => HandleResult(await _adminMealPlanService.DeleteMealPlanAsync(mealPlanId, cancellationToken));
}

public class RejectMealPlanRequest
{
    public string Reason { get; set; } = string.Empty;
}
