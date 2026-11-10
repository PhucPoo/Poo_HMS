namespace Poo_HMS.Application.Chat.DTOs;

public class AiChatConversationDto
{
    public long ConversationId { get; set; }
    public string Title { get; set; } = string.Empty;
    public int TotalTokens { get; set; }
    public bool TokenLimitReached { get; set; }
    public DateTime UpdatedAt { get; set; }
}
