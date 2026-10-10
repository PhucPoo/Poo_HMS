using Microsoft.AspNetCore.Mvc;
using Poo_HMS.Application.Foods.DTOs;
using Poo_HMS.Application.Foods.Interfaces;

namespace Poo_HMS.API.Controllers;

[ApiController]
[Route("api/admin/foods")]
public class AdminFoodController : ControllerBase
{
    private readonly IAdminFoodService _adminFoodService;
    private readonly IFoodService _foodService;

    public AdminFoodController(IAdminFoodService adminFoodService, IFoodService foodService)
    {
        _adminFoodService = adminFoodService;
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
    public async Task<IActionResult> GetFoods([FromQuery] FoodFilterDto filter, CancellationToken cancellationToken)
        => HandleResult(await _adminFoodService.FilterFoodsAsync(filter, cancellationToken));

    [HttpGet("{foodId:int}")]
    public async Task<IActionResult> GetFoodDetail(int foodId, CancellationToken cancellationToken)
        => HandleResult(await _foodService.GetFoodDetailAsync(foodId, null, cancellationToken));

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

    [HttpDelete("categories/{categoryId:int}")]
    public async Task<IActionResult> DeleteCategory(int categoryId, CancellationToken cancellationToken)
        => HandleResult(await _adminFoodService.DeleteCategoryAsync(categoryId, cancellationToken));
}

public class ToggleStatusRequest
{
    public bool IsActive { get; set; }
}
