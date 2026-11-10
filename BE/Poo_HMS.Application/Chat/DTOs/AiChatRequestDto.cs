using System.ComponentModel.DataAnnotations;

namespace Poo_HMS.Application.Chat.DTOs;

public class AiChatRequestDto
{
    public long? ConversationId { get; set; }

    [Required]
    [StringLength(2000, MinimumLength = 1)]
    public string Content { get; set; } = string.Empty;
}
