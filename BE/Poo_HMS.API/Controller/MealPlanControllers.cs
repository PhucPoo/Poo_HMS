using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using Poo_HMS.Application.MealPlans.DTOs;
using Poo_HMS.Application.MealPlans.Interfaces;

namespace Poo_HMS.API.Controllers;

[ApiController]
[Route("api/meal-plans")]
public class MealPlanController : ControllerBase
{
    private readonly IMealPlanService _mealPlanService;

    public MealPlanController(IMealPlanService mealPlanService)
    {
        _mealPlanService = mealPlanService;
    }
    private IActionResult HandleResult(MealPlanResultDto result)
    {
        if (result.Success)
        {
            return Ok(result);
        }

        return result.Message?.Contains("not found", StringComparison.OrdinalIgnoreCase) == true
            ? NotFound(result)
            : BadRequest(result);
    }

    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] string keyword, CancellationToken cancellationToken)
        => HandleResult(await _mealPlanService.SearchAsync(keyword, cancellationToken));

    [HttpGet("{mealPlanId:int}")]
    public async Task<IActionResult> GetMealPlanDetail(int mealPlanId, CancellationToken cancellationToken)
        => HandleResult(await _mealPlanService.GetMealPlanDetailAsync(mealPlanId, cancellationToken));

    [HttpPut("{mealPlanId:int}")]
    public async Task<IActionResult> UpdateMealPlan(int mealPlanId, [FromBody] UpdateMealPlanRequestDto request, CancellationToken cancellationToken)
        => HandleResult(await _mealPlanService.UpdateMealPlanAsync(mealPlanId, request, cancellationToken));

    [HttpDelete("{mealPlanId:int}")]
    public async Task<IActionResult> DeleteMealPlan(int mealPlanId, CancellationToken cancellationToken)
        => HandleResult(await _mealPlanService.DeleteMealPlanAsync(mealPlanId, cancellationToken));

    [HttpPost("{mealPlanId:int}/items")]
    public async Task<IActionResult> AddFoodToPlan(int mealPlanId, [FromBody] AddMealPlanItemRequestDto request, CancellationToken cancellationToken)
        => HandleResult(await _mealPlanService.AddFoodToPlanAsync(mealPlanId, request, cancellationToken));

    [HttpPut("items/{mealPlanDetailId:int}")]
    public async Task<IActionResult> UpdateFoodInPlan(int mealPlanDetailId, [FromBody] UpdateMealPlanItemRequestDto request, CancellationToken cancellationToken)
        => HandleResult(await _mealPlanService.UpdateFoodInPlanAsync(mealPlanDetailId, request, cancellationToken));

    [HttpDelete("items/{mealPlanDetailId:int}")]
    public async Task<IActionResult> RemoveFoodFromPlan(int mealPlanDetailId, CancellationToken cancellationToken)
        => HandleResult(await _mealPlanService.RemoveFoodFromPlanAsync(mealPlanDetailId, cancellationToken));

    [HttpGet("user/{userId:int}/recommended")]
    public async Task<IActionResult> GetRecommendedPlans(int userId, CancellationToken cancellationToken)
        => HandleResult(await _mealPlanService.GetRecommendedPlansAsync(userId, cancellationToken));

    [HttpGet("user/{userId:int}/date")]
    public async Task<IActionResult> GetMealPlanByDate(int userId, [FromQuery] DateOnly date, CancellationToken cancellationToken)
        => HandleResult(await _mealPlanService.GetMealPlanByDateAsync(userId, date, cancellationToken));

    [HttpGet("user/{userId:int}/date/{date}/score")]
    public async Task<IActionResult> GetMealPlanScore(int userId, DateOnly date, CancellationToken cancellationToken)
        => HandleResult(await _mealPlanService.GetMealPlanScoreAsync(userId, date, cancellationToken));

    [HttpPost("user/{userId:int}/score-preview")]
    [Authorize]
    public async Task<IActionResult> PreviewMealPlanScore(int userId, [FromBody] CreateMealPlanRequestDto request, CancellationToken cancellationToken)
        => int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var currentUserId) && currentUserId == userId
            ? HandleResult(await _mealPlanService.PreviewMealPlanScoreAsync(userId, request, cancellationToken))
            : Forbid();

    [HttpGet("user/{userId:int}/date/{date}/target-calories")]
    [Authorize]
    public async Task<IActionResult> GetTargetCalories(int userId, DateOnly date, CancellationToken cancellationToken)
        => int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var currentUserId) && currentUserId == userId
            ? HandleResult(await _mealPlanService.GetTargetCaloriesAsync(userId, date, cancellationToken))
            : Forbid();

    [HttpGet("user/{userId:int}/foods/{foodId:int}/warnings")]
    public async Task<IActionResult> GetFoodWarnings(int userId, int foodId, CancellationToken cancellationToken)
        => HandleResult(await _mealPlanService.GetFoodWarningsAsync(userId, foodId, cancellationToken));

    [HttpGet("user/{userId:int}/week")]
    public async Task<IActionResult> GetPlansByWeek(int userId, [FromQuery] DateOnly weekStart, CancellationToken cancellationToken)
        => HandleResult(await _mealPlanService.GetPlansByWeekAsync(userId, weekStart, cancellationToken));

    [HttpPost("user/{userId:int}")]
    public async Task<IActionResult> CreateMealPlan(int userId, [FromBody] CreateMealPlanRequestDto request, CancellationToken cancellationToken)
        => HandleResult(await _mealPlanService.CreateMealPlanAsync(userId, request, cancellationToken));

    [HttpPut("user/{userId:int}/{mealPlanId:int}/submit")]
    public async Task<IActionResult> SubmitMealPlan(
        int userId,
        int mealPlanId,
        [FromBody] CreateMealPlanRequestDto request,
        CancellationToken cancellationToken)
        => HandleResult(await _mealPlanService.SubmitMealPlanAsync(userId, mealPlanId, request, cancellationToken));

    [HttpPost("user/{userId:int}/generate")]
    [Authorize]
    public async Task<IActionResult> GeneratePersonalizedMealPlan(
        int userId,
        [FromQuery] DateOnly planDate,
        CancellationToken cancellationToken)
        => int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var currentUserId) && currentUserId == userId
            ? HandleResult(await _mealPlanService.GeneratePersonalizedMealPlanAsync(userId, planDate, cancellationToken))
            : Forbid();

    [HttpGet("user/{userId:int}/recommendations")]
    [Authorize]
    public async Task<IActionResult> GetPersonalizedMealPlanRecommendations(
        int userId,
        [FromQuery] DateOnly planDate,
        CancellationToken cancellationToken)
        => int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var currentUserId) && currentUserId == userId
            ? HandleResult(await _mealPlanService.GetPersonalizedMealPlanRecommendationsAsync(userId, planDate, cancellationToken))
            : Forbid();

    [HttpGet("user/{userId:int}/weekly-recommendations")]
    [Authorize]
    public async Task<IActionResult> GetWeeklyRecommendations(int userId, [FromQuery] DateOnly weekStart, CancellationToken cancellationToken)
        => int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var currentUserId) && currentUserId == userId
            ? HandleResult(await _mealPlanService.GetWeeklyRecommendationsAsync(userId, weekStart, cancellationToken))
            : Forbid();

    [HttpPost("user/{userId:int}/weekly-recommendations")]
    [Authorize]
    public async Task<IActionResult> SaveWeeklyRecommendations(int userId, [FromBody] SaveWeeklyMealPlansRequestDto request, CancellationToken cancellationToken)
        => int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var currentUserId) && currentUserId == userId
            ? HandleResult(await _mealPlanService.SaveWeeklyRecommendationsAsync(userId, request, cancellationToken))
            : Forbid();

}