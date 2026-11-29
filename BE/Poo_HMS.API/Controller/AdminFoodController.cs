using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Poo_HMS.Application.Foods.DTOs;
using Poo_HMS.Application.Foods.Interfaces;

namespace Poo_HMS.API.Controllers;

[ApiController]
[Authorize(Roles = "Admin")]
[Route("api/admin/foods")]
public class AdminFoodController : ControllerBase
{
    private readonly IAdminFoodService _adminFoodService;

    public AdminFoodController(IAdminFoodService adminFoodService)
    {
        _adminFoodService = adminFoodService;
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
    public async Task<IActionResult> GetFoods([FromQuery] FoodFilterDto filter, CancellationToken cancellationToken)
        => HandleResult(await _adminFoodService.FilterFoodsAsync(filter, cancellationToken));

    [HttpGet("{foodId:int}")]
    public async Task<IActionResult> GetFoodDetail(int foodId, CancellationToken cancellationToken)
        => HandleResult(await _adminFoodService.GetFoodDetailAsync(foodId, cancellationToken));

    [HttpGet("ingredients")]
    public async Task<IActionResult> GetIngredients(CancellationToken cancellationToken)
        => HandleResult(await _adminFoodService.GetIngredientCatalogAsync(cancellationToken));

    [HttpPost("ingredients")]
    public async Task<IActionResult> CreateIngredient(
        [FromBody] CreateIngredientRequestDto request,
        CancellationToken cancellationToken)
        => HandleResult(await _adminFoodService.CreateIngredientAsync(request, cancellationToken));

    [HttpPut("ingredients/{ingredientId:int}")]
    public async Task<IActionResult> UpdateIngredient(
        int ingredientId,
        [FromBody] CreateIngredientRequestDto request,
        CancellationToken cancellationToken)
        => HandleResult(await _adminFoodService.UpdateIngredientAsync(ingredientId, request, cancellationToken));

    [HttpDelete("ingredients/{ingredientId:int}")]
    public async Task<IActionResult> DeleteIngredient(int ingredientId, CancellationToken cancellationToken)
        => HandleResult(await _adminFoodService.DeleteIngredientAsync(ingredientId, cancellationToken));

    [HttpPost("backfill-ingredients")]
    public async Task<IActionResult> BackfillIngredients(CancellationToken cancellationToken)
        => HandleResult(await _adminFoodService.BackfillIngredientsAsync(cancellationToken));

    [HttpPost]
    public async Task<IActionResult> CreateFood([FromBody] CreateFoodRequestDto request, CancellationToken cancellationToken)
        => HandleResult(await _adminFoodService.CreateFoodAsync(request, cancellationToken));

    [HttpPut("{foodId:int}")]
    public async Task<IActionResult> UpdateFood(int foodId, [FromBody] UpdateFoodRequestDto request, CancellationToken cancellationToken)
        => HandleResult(await _adminFoodService.UpdateFoodAsync(foodId, request, cancellationToken));

    [HttpDelete("{foodId:int}")]
    public async Task<IActionResult> DeleteFood(int foodId, CancellationToken cancellationToken)
        => HandleResult(await _adminFoodService.DeleteFoodAsync(foodId, cancellationToken));

    [HttpPatch("{foodId:int}/status")]
    public async Task<IActionResult> ToggleStatus(int foodId, [FromBody] ToggleStatusRequest request, CancellationToken cancellationToken)
        => HandleResult(await _adminFoodService.ToggleFoodStatusAsync(foodId, request.IsActive, cancellationToken));

    [HttpGet("categories")]
    public async Task<IActionResult> GetCategories(CancellationToken cancellationToken)
        => HandleResult(await _adminFoodService.GetCategoriesAsync(cancellationToken));

    [HttpPost("categories")]
    public async Task<IActionResult> CreateCategory([FromBody] CreateFoodCategoryRequestDto request, CancellationToken cancellationToken)
        => HandleResult(await _adminFoodService.CreateCategoryAsync(request, cancellationToken));

    [HttpPut("categories/{categoryId:int}")]
    public async Task<IActionResult> UpdateCategory(int categoryId, [FromBody] CreateFoodCategoryRequestDto request, CancellationToken cancellationToken)
        => HandleResult(await _adminFoodService.UpdateCategoryAsync(categoryId, request, cancellationToken));

    [HttpDelete("categories/{categoryId:int}")]
    public async Task<IActionResult> DeleteCategory(int categoryId, CancellationToken cancellationToken)
        => HandleResult(await _adminFoodService.DeleteCategoryAsync(categoryId, cancellationToken));
}

public class ToggleStatusRequest
{
    public bool IsActive { get; set; }
}
