using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Poo_HMS.Application.Chat.DTOs;
using Poo_HMS.Application.Chat.Interfaces;
using Poo_HMS.Application.Chat.Services;

namespace Poo_HMS.API.Controller;

[ApiController]
[Route("api/ai-chat")]
[Authorize]
public class AiChatController : ControllerBase
{
    private const int MaxConversationCharacters = 12000;
    private readonly IAiChatService _aiChatService;

    public AiChatController(IAiChatService aiChatService)
    {
        _aiChatService = aiChatService;
    }

    [HttpPost("message")]
    public async Task<IActionResult> SendMessage(
        [FromBody] AiChatRequestDto request,
        CancellationToken cancellationToken)
    {
        if (request.Messages.Count == 0 ||
            !string.Equals(request.Messages[0].Role, "user", StringComparison.OrdinalIgnoreCase) ||
            !string.Equals(request.Messages[^1].Role, "user", StringComparison.OrdinalIgnoreCase))
        {
            return BadRequest(new { message = "Cuộc trò chuyện phải bắt đầu và kết thúc bằng tin nhắn của bạn." });
        }

        var totalCharacters = 0;
        for (var index = 0; index < request.Messages.Count; index++)
        {
            var message = request.Messages[index];
            var expectedRole = index % 2 == 0 ? "user" : "assistant";
            if (!string.Equals(message.Role, expectedRole, StringComparison.OrdinalIgnoreCase))
            {
                return BadRequest(new { message = "Lịch sử trò chuyện không hợp lệ." });
            }

            totalCharacters += message.Content.Length;
            if (totalCharacters > MaxConversationCharacters)
            {
                return BadRequest(new { message = "Cuộc trò chuyện quá dài. Hãy bắt đầu cuộc trò chuyện mới." });
            }
        }

        var reply = await _aiChatService.GetReplyAsync(request.Messages, cancellationToken);
        return Ok(new AiChatResponseDto
        {
            Success = true,
            Message = "Answered from the knowledge base.",
            Reply = reply
        });
    }
}
