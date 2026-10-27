using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Poo_HMS.Application.Goals.DTOs;
using Poo_HMS.Application.Goals.Interfaces;

namespace Poo_HMS.API.Controllers;

[ApiController]
[Route("api/Goal")]
public class GoalController : ControllerBase
{
    private readonly IGoalService _goalService;

    public GoalController(IGoalService goalService)
    {
        _goalService = goalService;
    }

    [HttpPost("suggest")]
    [Authorize]
    public async Task<IActionResult> Suggest([FromBody] GoalRequestDto request, CancellationToken cancellationToken)
    {
        var result = await _goalService.SuggestGoalsAsync(request, cancellationToken);
        if (!result.Success) return BadRequest(result);
        return Ok(result);
    }

    [HttpGet("options")]
    public async Task<IActionResult> GetAvailableGoals(CancellationToken cancellationToken)
        => Ok(await _goalService.GetAvailableGoalsAsync(cancellationToken));

    [HttpGet("user/{userId:int}")]
    [Authorize]
    public async Task<IActionResult> GetUserGoal(int userId, CancellationToken cancellationToken)
    {
        if (!CanAccessUser(userId))
            return Forbid();

        var result = await _goalService.GetUserGoalAsync(userId, cancellationToken);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpPut("user/{userId:int}")]
    [Authorize]
    public async Task<IActionResult> SaveUserGoal(
        int userId,
        [FromBody] SaveUserGoalRequestDto request,
        CancellationToken cancellationToken)
    {
        if (!CanAccessUser(userId))
            return Forbid();

        var result = await _goalService.SaveUserGoalAsync(userId, request, cancellationToken);
        if (result.Success)
            return Ok(result);

        return result.Message == "User not found." || result.Message == "Health goal not found."
            ? NotFound(result)
            : BadRequest(result);
    }

    private bool CanAccessUser(int userId)
    {
        if (User.IsInRole("Admin"))
            return true;

        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return int.TryParse(userIdClaim, out var authenticatedUserId) && authenticatedUserId == userId;
    }
}