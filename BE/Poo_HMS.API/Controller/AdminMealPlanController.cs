using Microsoft.AspNetCore.Mvc;
using Poo_HMS.Application.Admin.DTOs;
using Poo_HMS.Application.Admin.Interfaces;

namespace Poo_HMS.API.Controllers;

[ApiController]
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
    public async Task<IActionResult> GetAllMealPlans([FromQuery] string? keyword, CancellationToken cancellationToken)
        => HandleResult(await _adminMealPlanService.GetAllMealPlansAsync(keyword, cancellationToken));

    [HttpGet("{mealPlanId:int}")]
    public async Task<IActionResult> GetMealPlanDetail(int mealPlanId, CancellationToken cancellationToken)
        => HandleResult(await _adminMealPlanService.GetMealPlanDetailAsync(mealPlanId, cancellationToken));

    [HttpDelete("{mealPlanId:int}")]
    public async Task<IActionResult> DeleteMealPlan(int mealPlanId, CancellationToken cancellationToken)
        => HandleResult(await _adminMealPlanService.DeleteMealPlanAsync(mealPlanId, cancellationToken));
}
