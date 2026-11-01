using Microsoft.AspNetCore.Mvc;
using Poo_HMS.Application.Authentication.Interfaces;
using Poo_HMS.Application.Authentication.Services;
using Poo_HMS.Application.Users.DTOs;
using Poo_HMS.Application.Users.Interfaces;
namespace Poo_HMS.API.Controller
{
    [ApiController]
    [Route("api/[controller]")]
    public class UserController: ControllerBase
    {
        private readonly IUserService _userService;
        public UserController(IUserService userService)
        {
            _userService = userService;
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

        [HttpGet("{userId:int}/profile")]
        public async Task<IActionResult> GetProfile(int userId, CancellationToken cancellationToken)
        => HandleResult(await _userService.GetProfileAsync(userId, cancellationToken));

        [HttpPut("{userId:int}/profile")]
        public async Task<IActionResult> UpdateProfile(int userId, [FromBody] UpdateProfileRequestDto request, CancellationToken cancellationToken)
            => HandleResult(await _userService.UpdateProfileAsync(userId, request, cancellationToken));

        [HttpPatch("{userId:int}/display-name")]
        public async Task<IActionResult> UpdateDisplayName(int userId, [FromBody] UpdateDisplayNameRequestDto request, CancellationToken cancellationToken)
            => HandleResult(await _userService.UpdateDisplayNameAsync(userId, request, cancellationToken));

        [HttpPatch("{userId:int}/username")]
        public async Task<IActionResult> UpdateUsername(int userId, [FromBody] UpdateUsernameRequestDto request, CancellationToken cancellationToken)
            => HandleResult(await _userService.UpdateUsernameAsync(userId, request, cancellationToken));

        [HttpPatch("{userId:int}/email")]
        public async Task<IActionResult> UpdateEmail(int userId, [FromBody] UpdateEmailRequestDto request, CancellationToken cancellationToken)
            => HandleResult(await _userService.UpdateEmailAsync(userId, request, cancellationToken));

        [HttpPatch("{userId:int}/password")]
        public async Task<IActionResult> ChangePassword(int userId, [FromBody] ChangePasswordDto request, CancellationToken cancellationToken)
            => HandleResult(await _userService.ChangePasswordAsync(userId, request, cancellationToken));

        [HttpPatch("{userId:int}/avatar")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UpdateAvatar(int userId, [FromForm] UpdateAvatarRequestDto request, CancellationToken cancellationToken)
            => HandleResult(await _userService.UpdateAvatarAsync(userId, request, cancellationToken));

        [HttpGet("{userId:int}/status")]
        public async Task<IActionResult> GetAccountStatus(int userId, CancellationToken cancellationToken)
            => HandleResult(await _userService.GetAccountStatusAsync(userId, cancellationToken));

        [HttpGet("{userId:int}/creation-date")]
        public async Task<IActionResult> GetAccountCreationDate(int userId, CancellationToken cancellationToken)
            => HandleResult(await _userService.GetAccountCreationDateAsync(userId, cancellationToken));

        [HttpGet("{userId:int}/email-verification")]
        public async Task<IActionResult> GetEmailVerificationInfo(int userId, CancellationToken cancellationToken)
            => HandleResult(await _userService.GetEmailVerificationInfoAsync(userId, cancellationToken));

        [HttpDelete("{userId:int}")]
        public async Task<IActionResult> DeleteAccount(int userId, CancellationToken cancellationToken)
            => HandleResult(await _userService.DeleteAccountAsync(userId, cancellationToken));

        [HttpPost("{userId:int}/logout")]
        public async Task<IActionResult> Logout(int userId, CancellationToken cancellationToken)
            => HandleResult(await _userService.LogoutAsync(userId, cancellationToken));

        [HttpGet("{userId:int}/activity-history")]
        public async Task<IActionResult> GetPersonalActivityHistory(int userId, CancellationToken cancellationToken)
            => HandleResult(await _userService.GetPersonalActivityHistoryAsync(userId, cancellationToken));

        [HttpGet("{userId:int}/privacy-settings")]
        public async Task<IActionResult> GetPrivacySettings(int userId, CancellationToken cancellationToken)
            => HandleResult(await _userService.GetPrivacySettingsAsync(userId, cancellationToken));

        [HttpPut("{userId:int}/privacy-settings")]
        public async Task<IActionResult> UpdatePrivacySettings(int userId, [FromBody] PrivacySettingsDto request, CancellationToken cancellationToken)
            => HandleResult(await _userService.UpdatePrivacySettingsAsync(userId, request, cancellationToken));

        [HttpGet("{userId:int}/sessions")]
        public async Task<IActionResult> GetLoginSessions(int userId, CancellationToken cancellationToken)
            => HandleResult(await _userService.GetLoginSessionsAsync(userId, cancellationToken));

        [HttpPost("{userId:int}/sessions/logout-others")]
        public async Task<IActionResult> LogoutOtherDevices(int userId, CancellationToken cancellationToken)
            => HandleResult(await _userService.LogoutOtherDevicesAsync(userId, cancellationToken));

        [HttpPost("{userId:int}/deactivate")]
        public async Task<IActionResult> DeactivateAccount(int userId, CancellationToken cancellationToken)
            => HandleResult(await _userService.DeactivateAccountAsync(userId, cancellationToken));

        [HttpPost("reactivate")]
        public async Task<IActionResult> ReactivateAccount([FromBody] ReactivateAccountRequestDto request, CancellationToken cancellationToken)

            => HandleResult(await _userService.ReactivateAccountAsync(request, cancellationToken));
    }
}
