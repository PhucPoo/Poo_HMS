namespace Poo_HMS.Application.Chat.DTOs;

public class AiChatConversationDetailDto : AiChatConversationDto
{
    public List<AiChatMessageDto> Messages { get; set; } = [];
}
