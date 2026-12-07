using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Poo_HMS.Application.Foods.DTOs;
using Poo_HMS.Application.Foods.Interfaces;

namespace Poo_HMS.API.Controllers;

[ApiController]
[Authorize]
[Route("api/favorite-preferences")]
public class FavoritePreferencesController(IFavoritePreferenceService service) : ControllerBase
{
    private bool TryGetUserId(out int id) => int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out id) && id > 0;

    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId)) return Unauthorized();
        return Ok(new { success = true, data = await service.GetAsync(userId, cancellationToken) });
    }

    [HttpPost]
    public async Task<IActionResult> Add(FavoritePreferencesRequestDto request, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId)) return Unauthorized();
        try { return Ok(new { success = true, data = await service.AddAsync(userId, request.Names, cancellationToken) }); }
        catch (ArgumentException ex) { return BadRequest(new { success = false, message = ex.Message }); }
    }

    [HttpPut]
    public async Task<IActionResult> Replace(FavoritePreferencesRequestDto request, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId)) return Unauthorized();
        try { return Ok(new { success = true, data = await service.ReplaceAsync(userId, request.Names, cancellationToken) }); }
        catch (ArgumentException ex) { return BadRequest(new { success = false, message = ex.Message }); }
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId)) return Unauthorized();
        return await service.DeleteAsync(userId, id, cancellationToken) ? NoContent() : NotFound();
    }
}
