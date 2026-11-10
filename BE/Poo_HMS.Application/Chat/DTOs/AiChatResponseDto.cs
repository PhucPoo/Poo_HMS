namespace Poo_HMS.Application.Chat.DTOs;

public class AiChatResponseDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public string? Reply { get; set; }
    public long ConversationId { get; set; }
    public int TotalTokens { get; set; }
    public bool TokenLimitReached { get; set; }
}
