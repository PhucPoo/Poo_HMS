using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Poo_HMS.Application.Admin.DTOs;
using Poo_HMS.Application.Admin.Interfaces;

namespace Poo_HMS.API.Controllers;

[ApiController]
[Authorize(Roles = "Admin")]
[Route("api/admin/dashboard")]
public class AdminDashboardController : ControllerBase
{
    private readonly IAdminDashboardService _adminDashboardService;

    public AdminDashboardController(IAdminDashboardService adminDashboardService)
    {
        _adminDashboardService = adminDashboardService;
    }

    private IActionResult HandleResult(AdminDashboardResultDto result)
    {
        if (result.Success)
        {
            return Ok(result);
        }

        return BadRequest(result);
    }

    [HttpGet("metrics")]
    public async Task<IActionResult> GetMetrics(CancellationToken cancellationToken)
        => HandleResult(await _adminDashboardService.GetMetricsAsync(cancellationToken));

    [HttpGet("top-foods")]
    public async Task<IActionResult> GetTopUsedFoods([FromQuery] int count = 3, CancellationToken cancellationToken = default)
        => HandleResult(await _adminDashboardService.GetTopUsedFoodsAsync(count, cancellationToken));
}
