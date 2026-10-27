using System.ComponentModel.DataAnnotations;

namespace Poo_HMS.Application.Chat.DTOs;

public class AiChatRequestDto
{
    [Required]
    [MinLength(1)]
    [MaxLength(16)]
    public List<AiChatMessageDto> Messages { get; set; } = [];
}
