using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Poo_HMS.Application.HealthProfiles.DTOs;
using Poo_HMS.Application.HealthProfiles.Interfaces;

namespace Poo_HMS.API.Controller;

[ApiController]
[Authorize(Roles = "Admin")]
[Route("api/admin/health-conditions")]
public class AdminHealthConditionController : ControllerBase
{
    private readonly IAdminHealthConditionService _service;

    public AdminHealthConditionController(IAdminHealthConditionService service)
    {
        _service = service;
    }

    private IActionResult HandleResult(HealthConditionCatalogResultDto result)
    {
        if (result.Success)
            return Ok(result);

        return result.Message.Contains("Không tìm thấy", StringComparison.OrdinalIgnoreCase)
            ? NotFound(result)
            : BadRequest(result);
    }

    [HttpGet("{catalogType}")]
    public async Task<IActionResult> GetCatalog(
        string catalogType,
        CancellationToken cancellationToken)
        => HandleResult(await _service.GetCatalogAsync(catalogType, cancellationToken));

    [HttpPost("{catalogType}")]
    public async Task<IActionResult> Create(
        string catalogType,
        [FromBody] HealthConditionCatalogRequestDto request,
        CancellationToken cancellationToken)
        => HandleResult(await _service.CreateAsync(catalogType, request, cancellationToken));

    [HttpPut("{catalogType}/{id:int}")]
    public async Task<IActionResult> Update(
        string catalogType,
        int id,
        [FromBody] HealthConditionCatalogRequestDto request,
        CancellationToken cancellationToken)
        => HandleResult(await _service.UpdateAsync(catalogType, id, request, cancellationToken));

    [HttpDelete("{catalogType}/{id:int}")]
    public async Task<IActionResult> Delete(
        string catalogType,
        int id,
        CancellationToken cancellationToken)
        => HandleResult(await _service.DeleteAsync(catalogType, id, cancellationToken));
}
