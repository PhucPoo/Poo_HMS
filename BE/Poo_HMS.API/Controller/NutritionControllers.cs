using Microsoft.AspNetCore.Mvc;
using Poo_HMS.Application.Nutrition.DTOs;
using Poo_HMS.Application.Nutrition.Interfaces;

namespace Poo_HMS.API.Controllers;

[ApiController]
[Route("api/nutrition")]
public class NutritionController : ControllerBase
{
    private readonly INutritionService _nutritionService;

    public NutritionController(INutritionService nutritionService)
    {
        _nutritionService = nutritionService;
    }
    private IActionResult HandleResult(NutritionResultDto result)
    {
        if (result.Success)
        {
            return Ok(result);
        }

        return result.Message?.Contains("not found", StringComparison.OrdinalIgnoreCase) == true
            ? NotFound(result)
            : BadRequest(result);
    }

    [HttpGet("food/{foodId:int}")]
    public async Task<IActionResult> GetFoodNutrition(int foodId, CancellationToken cancellationToken)
        => HandleResult(await _nutritionService.GetFoodNutritionAsync(foodId, cancellationToken));

    [HttpGet("daily-needs/{userId:int}")]
    public async Task<IActionResult> CalculateDailyNeeds(int userId, CancellationToken cancellationToken)
        => HandleResult(await _nutritionService.CalculateDailyNeedsAsync(userId, cancellationToken));

    [HttpPost("daily-summary/{userId:int}")]
    public async Task<IActionResult> GetDailySummary(int userId, [FromBody] List<ConsumptionItemDto> consumedItems, CancellationToken cancellationToken)
        => HandleResult(await _nutritionService.GetDailySummaryAsync(userId, consumedItems, cancellationToken));

    [HttpPost("meal")]
    public async Task<IActionResult> CalculateMealNutrition([FromBody] List<ConsumptionItemDto> items, CancellationToken cancellationToken)
        => HandleResult(await _nutritionService.CalculateMealNutritionAsync(items, cancellationToken));

}