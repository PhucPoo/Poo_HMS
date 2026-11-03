using Microsoft.AspNetCore.Mvc;
using Poo_HMS.Application.HealthProfiles.DTOs;
using Poo_HMS.Application.HealthProfiles.Interfaces;

namespace Poo_HMS.API.Controllers;

[ApiController]
[Route("api/health-profiles")]
public class HealthProfileController : ControllerBase
{
    private readonly IHealthProfileService _healthProfileService;

    public HealthProfileController(IHealthProfileService healthProfileService)
    {
        _healthProfileService = healthProfileService;
    }
    private IActionResult HandleResult(HealthProfileResultDto result)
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
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
        => HandleResult(await _healthProfileService.GetAllAsync(cancellationToken));

    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] string keyword, CancellationToken cancellationToken)
        => HandleResult(await _healthProfileService.SearchAsync(keyword, cancellationToken));

    [HttpGet("{userId:int}")]
    public async Task<IActionResult> GetByUserId(int userId, CancellationToken cancellationToken)
        => HandleResult(await _healthProfileService.GetByUserIdAsync(userId, cancellationToken));

    [HttpGet("{userId:int}/overview")]
    public async Task<IActionResult> GetOverview(int userId, CancellationToken cancellationToken)
        => HandleResult(await _healthProfileService.GetOverviewAsync(userId, cancellationToken));

    [HttpGet("{userId:int}/conditions")]
    public async Task<IActionResult> GetHealthConditions(int userId, CancellationToken cancellationToken)
    {
        var result = await _healthProfileService.GetHealthConditionsAsync(userId, cancellationToken);
        return result.Success ? Ok(result) : NotFound(result);
    }

    [HttpGet("allergies")]
    public async Task<IActionResult> GetAllergyOptions(CancellationToken cancellationToken)
        => Ok(new
        {
            Success = true,
            Data = await _healthProfileService.GetAllergyOptionsAsync(cancellationToken)
        });

    [HttpGet("diseases")]
    public async Task<IActionResult> GetDiseaseOptions(CancellationToken cancellationToken)
        => Ok(new
        {
            Success = true,
            Data = await _healthProfileService.GetDiseaseOptionsAsync(cancellationToken)
        });

    [HttpPut("{userId:int}/conditions")]
    public async Task<IActionResult> UpdateHealthConditions(
        int userId,
        [FromBody] UpdateHealthConditionsRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await _healthProfileService.UpdateHealthConditionsAsync(userId, request, cancellationToken);
        if (result.Success)
            return Ok(result);
        return result.Message.Contains("not found", StringComparison.OrdinalIgnoreCase)
            ? NotFound(result)
            : BadRequest(result);
    }

    [HttpPost("{userId:int}")]
    public async Task<IActionResult> Create(int userId, [FromBody] CreateHealthProfileRequestDto request, CancellationToken cancellationToken)
        => HandleResult(await _healthProfileService.CreateAsync(userId, request, cancellationToken));

    [HttpPut("{userId:int}")]
    public async Task<IActionResult> Update(int userId, [FromBody] UpdateHealthProfileRequestDto request, CancellationToken cancellationToken)
        => HandleResult(await _healthProfileService.UpdateAsync(userId, request, cancellationToken));

    [HttpPatch("{userId:int}/age")]
    public async Task<IActionResult> UpdateAge(int userId, [FromQuery] int age, CancellationToken cancellationToken)
        => HandleResult(await _healthProfileService.UpdateAgeAsync(userId, age, cancellationToken));

    [HttpPatch("{userId:int}/gender")]
    public async Task<IActionResult> UpdateGender(int userId, [FromQuery] string gender, CancellationToken cancellationToken)
        => HandleResult(await _healthProfileService.UpdateGenderAsync(userId, gender, cancellationToken));

    [HttpPatch("{userId:int}/height")]
    public async Task<IActionResult> UpdateHeight(int userId, [FromQuery] decimal height, CancellationToken cancellationToken)
        => HandleResult(await _healthProfileService.UpdateHeightAsync(userId, height, cancellationToken));

    [HttpPatch("{userId:int}/weight")]
    public async Task<IActionResult> UpdateWeight(int userId, [FromQuery] decimal weight, CancellationToken cancellationToken)
        => HandleResult(await _healthProfileService.UpdateWeightAsync(userId, weight, cancellationToken));

    [HttpPatch("{userId:int}/activity-level")]
    public async Task<IActionResult> UpdateActivityLevel(int userId, [FromQuery] string activityLevel, CancellationToken cancellationToken)
        => HandleResult(await _healthProfileService.UpdateActivityLevelAsync(userId, activityLevel, cancellationToken));

    [HttpPost("{userId:int}/calculate-bmi")]
    public async Task<IActionResult> CalculateBmi(int userId, CancellationToken cancellationToken)
        => HandleResult(await _healthProfileService.CalculateBmiAsync(userId, cancellationToken));
    
}