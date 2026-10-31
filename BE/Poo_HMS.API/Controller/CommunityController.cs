using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Poo_HMS.API.Hubs;
using Poo_HMS.Application.Community.DTOs;
using Poo_HMS.Application.Community.Interfaces;
using System.Security.Claims;

namespace Poo_HMS.API.Controller;

[ApiController]
[Route("api/community")]
[Authorize]
public sealed class CommunityController : ControllerBase
{
    private readonly ICommunityService _communityService;
    private readonly IHubContext<CommunityHub> _communityHub;

    public CommunityController(
        ICommunityService communityService,
        IHubContext<CommunityHub> communityHub)
    {
        _communityService = communityService;
        _communityHub = communityHub;
    }

    [HttpGet("posts")]
    public async Task<ActionResult<IReadOnlyList<CommunityPostDto>>> GetPosts(
        CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
        {
            return Unauthorized();
        }

        return Ok(await _communityService.GetPostsAsync(userId, cancellationToken));
    }

    [HttpPost("posts")]
    [RequestSizeLimit(5 * 1024 * 1024 + 128 * 1024)]
    public async Task<ActionResult> CreatePost(CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
        {
            return Unauthorized();
        }

        // 1. Trường hợp gửi JSON (bài viết dạng text)
        if (Request.HasJsonContentType())
        {
            var textRequest = await Request.ReadFromJsonAsync<CreateCommunityTextPostRequestDto>(cancellationToken: cancellationToken);
            if (textRequest == null)
            {
                return BadRequest(new { message = "Dữ liệu bài viết không hợp lệ." });
            }

            return await HandleMutationAsync(
                await _communityService.CreateTextPostAsync(userId, textRequest, cancellationToken),
                cancellationToken);
        }

        // 2. Trường hợp gửi Multipart/Form-Data (có thể có ảnh kèm theo)
        CreateCommunityPostRequestDto request;
        if (Request.HasFormContentType)
        {
            try
            {
                var form = await Request.ReadFormAsync(cancellationToken);
                request = new CreateCommunityPostRequestDto
                {
                    Content = form["content"].FirstOrDefault(),
                    Image = form.Files.GetFile("image") ?? form.Files.FirstOrDefault()
                };
            }
            catch (InvalidDataException)
            {
                return BadRequest(new { message = "Không đọc được ảnh tải lên. Hãy thử chọn lại tệp ảnh." });
            }
        }
        // 3. Trường hợp gửi binary image trực tiếp
        else if (Request.ContentType?.StartsWith("image/", StringComparison.OrdinalIgnoreCase) == true &&
                 Request.ContentLength is > 0)
        {
            var fileName = Request.ContentType.ToLowerInvariant() switch
            {
                "image/jpeg" => "upload.jpg",
                "image/png" => "upload.png",
                "image/webp" => "upload.webp",
                "image/gif" => "upload.gif",
                _ => "upload"
            };
            request = new CreateCommunityPostRequestDto
            {
                Content = Request.Query["content"].FirstOrDefault(),
                Image = new FormFile(Request.Body, 0, Request.ContentLength.Value, "image", fileName)
            };
        }
        else
        {
            return BadRequest(new
            {
                message = "Định dạng dữ liệu không được hỗ trợ (chỉ chấp nhận JSON hoặc multipart/form-data)."
            });
        }

        return await HandleMutationAsync(
            await _communityService.CreatePostAsync(userId, request, cancellationToken),
            cancellationToken);
    }

    [HttpPost("posts/{postId:int}/comments")]
    public async Task<ActionResult> AddComment(
        int postId,
        [FromBody] CreateCommunityCommentRequestDto request,
        CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
        {
            return Unauthorized();
        }

        return await HandleMutationAsync(
            await _communityService.AddCommentAsync(userId, postId, request, cancellationToken),
            cancellationToken);
    }

    [HttpPost("posts/{postId:int}/reaction")]
    public async Task<ActionResult> ToggleReaction(
        int postId,
        [FromBody] SetCommunityReactionRequestDto request,
        CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
        {
            return Unauthorized();
        }

        return await HandleMutationAsync(
            await _communityService.ToggleReactionAsync(userId, postId, request, cancellationToken),
            cancellationToken);
    }

    private async Task<ActionResult> HandleMutationAsync(
        CommunityOperationResultDto result,
        CancellationToken cancellationToken)
    {
        if (result.NotFound)
        {
            return NotFound(new { message = result.Message });
        }

        if (!result.Success)
        {
            return BadRequest(new { message = result.Message });
        }

        await _communityHub.Clients.All.SendAsync("CommunityUpdated", cancellationToken);
        return result.PostId.HasValue ? Ok(new { id = result.PostId.Value }) : Ok();
    }

    private bool TryGetUserId(out int userId)
    {
        return int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out userId);
    }
}