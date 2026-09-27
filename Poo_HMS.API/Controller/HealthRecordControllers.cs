using Microsoft.AspNetCore.Mvc;
using Poo_HMS.Application.HealthRecords.DTOs;
using Poo_HMS.Application.HealthRecords.Interfaces;

namespace Poo_HMS.API.Controllers;

[ApiController]
[Route("api/health-records")]
public class HealthRecordController : ControllerBase
{
    private readonly IHealthRecordService _healthRecordService;

    public HealthRecordController(IHealthRecordService healthRecordService)
    {
        _healthRecordService = healthRecordService;
    }
    private IActionResult HandleResult(HealthRecordResultDto result)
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
        => HandleResult(await _healthRecordService.GetAllAsync(cancellationToken));

    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] string keyword, CancellationToken cancellationToken)
        => HandleResult(await _healthRecordService.SearchAsync(keyword, cancellationToken));

    [HttpGet("filter")]
    public async Task<IActionResult> FilterByTime([FromQuery] DateTime from, [FromQuery] DateTime to, CancellationToken cancellationToken)
        => HandleResult(await _healthRecordService.FilterByTimeAsync(from, to, cancellationToken));

    [HttpGet("{recordId:int}")]
    public async Task<IActionResult> GetDetail(int recordId, CancellationToken cancellationToken)
        => HandleResult(await _healthRecordService.GetDetailAsync(recordId, cancellationToken));

    [HttpPut("{recordId:int}")]
    public async Task<IActionResult> Update(int recordId, [FromBody] UpdateHealthRecordRequestDto request, CancellationToken cancellationToken)
        => HandleResult(await _healthRecordService.UpdateAsync(recordId, request, cancellationToken));

    [HttpDelete("{recordId:int}")]
    public async Task<IActionResult> Delete(int recordId, CancellationToken cancellationToken)
        => HandleResult(await _healthRecordService.DeleteAsync(recordId, cancellationToken));

    [HttpPost("{userId:int}")]
    public async Task<IActionResult> Create(int userId, [FromBody] CreateHealthRecordRequestDto request, CancellationToken cancellationToken)
        => HandleResult(await _healthRecordService.CreateAsync(userId, request, cancellationToken));

    [HttpPost("{userId:int}/metrics")]
    public async Task<IActionResult> RecordMetrics(int userId, [FromBody] CreateHealthRecordRequestDto request, CancellationToken cancellationToken)
        => HandleResult(await _healthRecordService.RecordMetricsAsync(userId, request, cancellationToken));

    [HttpPost("{userId:int}/weight")]
    public async Task<IActionResult> RecordWeight(int userId, [FromQuery] decimal weight, [FromQuery] DateTime? date, CancellationToken cancellationToken)
        => HandleResult(await _healthRecordService.RecordWeightAsync(userId, weight, date, cancellationToken));

    [HttpPost("{userId:int}/height")]
    public async Task<IActionResult> RecordHeight(int userId, [FromQuery] decimal height, [FromQuery] DateTime? date, CancellationToken cancellationToken)
        => HandleResult(await _healthRecordService.RecordHeightAsync(userId, height, date, cancellationToken));

    [HttpPost("{userId:int}/bmi")]
    public async Task<IActionResult> RecordBmi(int userId, [FromQuery] decimal bmi, [FromQuery] DateTime? date, CancellationToken cancellationToken)
        => HandleResult(await _healthRecordService.RecordBmiAsync(userId, bmi, date, cancellationToken));

    [HttpGet("user/{userId:int}")]
    public async Task<IActionResult> GetByUser(int userId, CancellationToken cancellationToken)
        => HandleResult(await _healthRecordService.GetByUserAsync(userId, cancellationToken));

    [HttpGet("user/{userId:int}/history")]
    public async Task<IActionResult> GetHistory(int userId, CancellationToken cancellationToken)
        => HandleResult(await _healthRecordService.GetHistoryAsync(userId, cancellationToken));

    [HttpGet("user/{userId:int}/weight-history")]
    public async Task<IActionResult> GetWeightHistory(int userId, CancellationToken cancellationToken)
        => HandleResult(await _healthRecordService.GetWeightHistoryAsync(userId, cancellationToken));

    [HttpGet("user/{userId:int}/stats")]
    public async Task<IActionResult> GetStats(int userId, [FromQuery] DateTime from, [FromQuery] DateTime to, CancellationToken cancellationToken)
        => HandleResult(await _healthRecordService.GetStatsAsync(userId, from, to, cancellationToken));

    [HttpGet("user/{userId:int}/progress")]
    public async Task<IActionResult> GetProgress(int userId, [FromQuery] DateTime from, [FromQuery] DateTime to, CancellationToken cancellationToken)
        => HandleResult(await _healthRecordService.GetProgressAsync(userId, from, to, cancellationToken));

}