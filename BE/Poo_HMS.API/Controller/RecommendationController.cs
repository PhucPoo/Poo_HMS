using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Poo_HMS.Application.Nutrition.DTOs;
using Poo_HMS.Application.Nutrition.Interfaces;

namespace Poo_HMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RecommendationController : ControllerBase
{
    private readonly INutritionRecommendationService _recommendationService;

    public RecommendationController(INutritionRecommendationService recommendationService)
    {
        _recommendationService = recommendationService;
    }

    [HttpPost]
    [Authorize]
    [Route("mealplan")]
    public async Task<IActionResult> RecommendMealPlan([FromBody] RecommendationRequestDto request, CancellationToken cancellationToken)
    {
        var result = await _recommendationService.RecommendAsync(request, cancellationToken);
        if (!result.Success) return BadRequest(result);
        return Ok(result);
    }
}