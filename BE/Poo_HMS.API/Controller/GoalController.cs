using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Poo_HMS.Application.Goals.DTOs;
using Poo_HMS.Application.Goals.Interfaces;

namespace Poo_HMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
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
}