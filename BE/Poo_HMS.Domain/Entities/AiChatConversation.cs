namespace Poo_HMS.Domain.Entities;

public class AiChatConversation
{
    public long AiChatConversationID { get; set; }
    public int UserID { get; set; }
    public string Title { get; set; } = string.Empty;
    public string MessagesJson { get; set; } = "[]";
    public int TotalTokens { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
