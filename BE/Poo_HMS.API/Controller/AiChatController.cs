using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Poo_HMS.Application.Chat.DTOs;
using Poo_HMS.Application.Chat.Interfaces;

namespace Poo_HMS.API.Controller;

[ApiController]
[Route("api/ai-chat")]
[Authorize]
public class AiChatController : ControllerBase
{
    private readonly IAiChatConversationService _conversationService;
    private readonly IAiChatSuggestionService _suggestionService;

    public AiChatController(
        IAiChatConversationService conversationService,
        IAiChatSuggestionService suggestionService)
    {
        _conversationService = conversationService;
        _suggestionService = suggestionService;
    }

    [HttpGet("suggestions")]
    public async Task<IActionResult> GetSuggestions(CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
        {
            return Unauthorized();
        }

        return Ok(await _suggestionService.GetSuggestionsAsync(userId, cancellationToken));
    }

    [HttpGet("conversations")]
    public async Task<IActionResult> GetConversations(CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
        {
            return Unauthorized();
        }

        return Ok(await _conversationService.GetConversationsAsync(userId, cancellationToken));
    }

    [HttpGet("conversations/{conversationId:long}")]
    public async Task<IActionResult> GetConversation(long conversationId, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
        {
            return Unauthorized();
        }

        var conversation = await _conversationService.GetConversationAsync(userId, conversationId, cancellationToken);
        return conversation is null
            ? NotFound(new { message = "Không tìm thấy cuộc trò chuyện." })
            : Ok(conversation);
    }

    [HttpDelete("conversations/{conversationId:long}")]
    public async Task<IActionResult> DeleteConversation(long conversationId, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
        {
            return Unauthorized();
        }

        return await _conversationService.DeleteConversationAsync(userId, conversationId, cancellationToken)
            ? NoContent()
            : NotFound(new { message = "Không tìm thấy cuộc trò chuyện." });
    }

    [HttpPost("message")]
    public async Task<IActionResult> SendMessage([FromBody] AiChatRequestDto request, CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
        {
            return Unauthorized();
        }

        var result = await _conversationService.SendMessageAsync(userId, request, cancellationToken);
        return result.Status switch
        {
            AiChatSendStatus.NotFound => NotFound(new { message = "Không tìm thấy cuộc trò chuyện." }),
            AiChatSendStatus.TokenLimitReached => Conflict(new
            {
                message = "Cuộc trò chuyện đã đạt giới hạn 50.000 token. Vui lòng tạo cuộc trò chuyện mới."
            }),
            AiChatSendStatus.Success => Ok(result.Response),
            _ => throw new InvalidOperationException("Unknown chat send status.")
        };
    }

    private bool TryGetUserId(out int userId) =>
        int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out userId);
}
