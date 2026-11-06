using Microsoft.AspNetCore.Mvc;
using Poo_HMS.Application.Foods.DTOs;
using Poo_HMS.Application.Foods.Interfaces;

namespace Poo_HMS.API.Controllers;

[ApiController]
[Route("api/foods")]
public class FoodController : ControllerBase
{
    private readonly IFoodService _foodService;

    public FoodController(IFoodService foodService)
    {
        _foodService = foodService;
    }
    private IActionResult HandleResult(FoodResultDto result)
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
    public async Task<IActionResult> GetFoods(
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        CancellationToken cancellationToken)
        => HandleResult(await _foodService.GetFoodsAsync(page, pageSize, cancellationToken));

    [HttpGet("{foodId:int}")]
    public async Task<IActionResult> GetFoodDetail(int foodId, [FromQuery] int? currentUserId, CancellationToken cancellationToken)
        => HandleResult(await _foodService.GetFoodDetailAsync(foodId, currentUserId, cancellationToken));

    [HttpGet("search")]
    public async Task<IActionResult> SearchFoods([FromQuery] string keyword, CancellationToken cancellationToken)
        => HandleResult(await _foodService.SearchFoodsAsync(keyword, cancellationToken));

    [HttpGet("category/{categoryId:int}")]
    public async Task<IActionResult> FilterByCategory(int categoryId, CancellationToken cancellationToken)
        => HandleResult(await _foodService.FilterByCategoryAsync(categoryId, cancellationToken));

    [HttpGet("meal-type/{mealType}")]
    public async Task<IActionResult> FilterByMealType(string mealType, CancellationToken cancellationToken)
        => HandleResult(await _foodService.FilterByMealTypeAsync(mealType, cancellationToken));

    [HttpGet("calories")]
    public async Task<IActionResult> FilterByCalories([FromQuery] decimal minCalories, [FromQuery] decimal maxCalories, CancellationToken cancellationToken)
        => HandleResult(await _foodService.FilterByCaloriesAsync(minCalories, maxCalories, cancellationToken));

    [HttpGet("nutrition-filter")]
    public async Task<IActionResult> FilterByNutrition(
        [FromQuery] decimal? minProtein,
        [FromQuery] decimal? maxCarb,
        [FromQuery] decimal? maxFat,
        CancellationToken cancellationToken)
        => HandleResult(await _foodService.FilterByNutritionAsync(minProtein, maxCarb, maxFat, cancellationToken));

    [HttpGet("health-goal/{healthGoal}")]
    public async Task<IActionResult> FilterByHealthGoal(string healthGoal, CancellationToken cancellationToken)
        => HandleResult(await _foodService.FilterByHealthGoalAsync(healthGoal, cancellationToken));

    [HttpGet("diet-type/{dietType}")]
    public async Task<IActionResult> FilterByDietType(string dietType, CancellationToken cancellationToken)
        => HandleResult(await _foodService.FilterByDietTypeAsync(dietType, cancellationToken));

    [HttpGet("filter")]
    public async Task<IActionResult> FilterFoods([FromQuery] FoodFilterDto filter, CancellationToken cancellationToken)
        => HandleResult(await _foodService.FilterFoodsAsync(filter, cancellationToken));

    [HttpGet("{foodId:int}/nutrition")]
    public async Task<IActionResult> GetNutritionInfo(int foodId, CancellationToken cancellationToken)
        => HandleResult(await _foodService.GetNutritionInfoAsync(foodId, cancellationToken));

    [HttpGet("{foodId:int}/ingredients")]
    public async Task<IActionResult> GetIngredients(int foodId, CancellationToken cancellationToken)
        => HandleResult(await _foodService.GetIngredientsAsync(foodId, cancellationToken));

    [HttpGet("{foodId:int}/cooking-info")]
    public async Task<IActionResult> GetCookingInfo(int foodId, CancellationToken cancellationToken)
        => HandleResult(await _foodService.GetCookingInfoAsync(foodId, cancellationToken));

    [HttpGet("health-condition/{userId:int}")]
    public async Task<IActionResult> GetFoodsByHealthCondition(int userId, CancellationToken cancellationToken)
        => HandleResult(await _foodService.GetFoodsByHealthConditionAsync(userId, cancellationToken));

    [HttpGet("recommended/{userId:int}")]
    public async Task<IActionResult> GetRecommendedFoods(int userId, CancellationToken cancellationToken)
        => HandleResult(await _foodService.GetRecommendedFoodsAsync(userId, cancellationToken));

    [HttpGet("favorites/{userId:int}")]
    public async Task<IActionResult> GetFavoriteFoods(int userId, CancellationToken cancellationToken)
        => HandleResult(await _foodService.GetFavoriteFoodsAsync(userId, cancellationToken));

    [HttpPost("{foodId:int}/favorites/{userId:int}")]
    public async Task<IActionResult> AddFavoriteFood(int foodId, int userId, CancellationToken cancellationToken)
        => HandleResult(await _foodService.AddFavoriteFoodAsync(userId, foodId, cancellationToken));

    [HttpDelete("{foodId:int}/favorites/{userId:int}")]
    public async Task<IActionResult> RemoveFavoriteFood(int foodId, int userId, CancellationToken cancellationToken)
        => HandleResult(await _foodService.RemoveFavoriteFoodAsync(userId, foodId, cancellationToken));

    [HttpGet("{foodId:int}/reviews")]
    public async Task<IActionResult> GetReviews(int foodId, CancellationToken cancellationToken)
        => HandleResult(await _foodService.GetReviewsAsync(foodId, cancellationToken));

    [HttpPost("{foodId:int}/reviews/{userId:int}")]
    public async Task<IActionResult> AddReview(int foodId, int userId, [FromBody] AddFoodReviewRequestDto request, CancellationToken cancellationToken)
        => HandleResult(await _foodService.AddReviewAsync(userId, foodId, request, cancellationToken));

    [HttpPost("{foodId:int}/reports/{userId:int}")]
    public async Task<IActionResult> ReportFood(int foodId, int userId, [FromBody] CreateFoodReportRequestDto request, CancellationToken cancellationToken)
        => HandleResult(await _foodService.ReportFoodAsync(userId, foodId, request, cancellationToken));
    
}