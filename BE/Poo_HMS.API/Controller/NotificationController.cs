using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Poo_HMS.Application.Notifications.DTOs;
using Poo_HMS.Application.Notifications.Interfaces;

namespace Poo_HMS.API.Controllers;

[ApiController]
[Authorize]
[Route("api/notifications")]
public class NotificationController : ControllerBase
{
    private readonly INotificationService _notificationService;

    public NotificationController(INotificationService notificationService)
    {
        _notificationService = notificationService;
    }

    [HttpGet]
    public async Task<IActionResult> GetNotifications(CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId)) return Unauthorized();
        return Ok(await _notificationService.GetNotificationsAsync(userId, cancellationToken));
    }

    [HttpPatch("{notificationId:int}/read")]
    public async Task<IActionResult> MarkAsRead(int notificationId, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId)) return Unauthorized();

        var detail = await _notificationService.GetNotificationDetailAsync(notificationId, cancellationToken);
        if (!detail.Success || detail.Detail is null) return NotFound(detail);
        if (detail.Detail.UserID != userId) return Forbid();

        var result = await _notificationService.MarkAsReadAsync(notificationId, cancellationToken);
        return result.Success ? Ok(result) : NotFound(result);
    }

    private bool TryGetUserId(out int userId) =>
        int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out userId);
}
