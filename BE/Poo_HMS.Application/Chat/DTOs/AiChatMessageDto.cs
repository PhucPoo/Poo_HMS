using System.ComponentModel.DataAnnotations;

namespace Poo_HMS.Application.Chat.DTOs;

public class AiChatMessageDto
{
    [Required]
    [StringLength(10)]
    public string Role { get; set; } = string.Empty;

    [Required]
    [StringLength(2000, MinimumLength = 1)]
    public string Content { get; set; } = string.Empty;
}
