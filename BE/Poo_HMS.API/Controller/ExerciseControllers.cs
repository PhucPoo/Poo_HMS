using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Poo_HMS.Application.Exercises.DTOs;
using Poo_HMS.Application.Exercises.Interfaces;

namespace Poo_HMS.API.Controllers;

[ApiController]
[Route("api/exercises")]
public class ExerciseController : ControllerBase
{
    private readonly IExerciseService _exerciseService;

    public ExerciseController(IExerciseService exerciseService)
    {
        _exerciseService = exerciseService;
    }
    private IActionResult HandleResult<T>(T? result) where T : class
        => result is null ? NotFound() : Ok(result);

    private IActionResult HandleResult(bool deleted)
        => deleted ? NoContent() : NotFound();


    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetList([FromQuery] ExerciseFilterDto filter, CancellationToken cancellationToken)
        => Ok(await _exerciseService.GetListAsync(filter, cancellationToken));

    [HttpGet("admin")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAllForAdmin(CancellationToken cancellationToken)
        => Ok(await _exerciseService.GetAllForAdminAsync(cancellationToken));

    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(int id, CancellationToken cancellationToken)
        => HandleResult(await _exerciseService.GetByIdAsync(id, cancellationToken));

    [HttpGet("suggest")]
    [AllowAnonymous]
    public async Task<IActionResult> SuggestByBmi([FromQuery] double bmi, [FromQuery] string goal, [FromQuery] string fitnessLevel, CancellationToken cancellationToken)
        => Ok(await _exerciseService.SuggestByBmiAsync(bmi, goal, fitnessLevel, cancellationToken));

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] ExerciseCreateDto dto, CancellationToken cancellationToken)
    {
        var result = await _exerciseService.CreateAsync(dto, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] ExerciseUpdateDto dto, CancellationToken cancellationToken)
    {
        dto.Id = id;
        return HandleResult(await _exerciseService.UpdateAsync(dto, cancellationToken));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
        => HandleResult(await _exerciseService.DeleteAsync(id, cancellationToken));

}