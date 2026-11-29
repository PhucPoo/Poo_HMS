using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Poo_HMS.Application.Users.DTOs;
using Poo_HMS.Application.Users.Interfaces;

namespace Poo_HMS.API.Controllers;

[ApiController]
[Authorize(Roles = "Admin")]
[Route("api/admin/users")]
public class AdminUserController : ControllerBase
{
    private readonly IAdminUserService _adminUserService;

    public AdminUserController(IAdminUserService adminUserService)
    {
        _adminUserService = adminUserService;
    }

    private IActionResult HandleResult(UserResultDto result)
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
    public async Task<IActionResult> GetUsers([FromQuery] UserFilterDto filter, CancellationToken cancellationToken)
        => HandleResult(await _adminUserService.FilterUsersAsync(filter, cancellationToken));

    [HttpGet("{userId:int}")]
    public async Task<IActionResult> GetUserDetail(int userId, CancellationToken cancellationToken)
        => HandleResult(await _adminUserService.GetUserDetailAsync(userId, cancellationToken));

    [HttpGet("{userId:int}/activities")]
    public async Task<IActionResult> GetUserActivities(int userId, CancellationToken cancellationToken)
        => HandleResult(await _adminUserService.GetUserActivitiesAsync(userId, cancellationToken));

    [HttpPatch("{userId:int}/lock")]
    public async Task<IActionResult> LockAccount(int userId, CancellationToken cancellationToken)
        => HandleResult(await _adminUserService.LockAccountAsync(userId, cancellationToken));

    [HttpPatch("{userId:int}/unlock")]
    public async Task<IActionResult> UnlockAccount(int userId, CancellationToken cancellationToken)
        => HandleResult(await _adminUserService.UnlockAccountAsync(userId, cancellationToken));

    [HttpPatch("{userId:int}/deactivate")]
    public async Task<IActionResult> DeactivateAccount(int userId, CancellationToken cancellationToken)
        => HandleResult(await _adminUserService.DeactivateAccountAsync(userId, cancellationToken));

    [HttpPatch("{userId:int}/role")]
    public async Task<IActionResult> ChangeRole(int userId, [FromBody] ChangeRoleRequestDto request, CancellationToken cancellationToken)
        => HandleResult(await _adminUserService.ChangeRoleAsync(userId, request, cancellationToken));

    [HttpDelete("{userId:int}")]
    public async Task<IActionResult> DeleteAccount(int userId, CancellationToken cancellationToken)
        => HandleResult(await _adminUserService.DeleteAccountAsync(userId, cancellationToken));
}
