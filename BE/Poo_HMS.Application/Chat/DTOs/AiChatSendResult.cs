namespace Poo_HMS.Application.Chat.DTOs;

public enum AiChatSendStatus
{
    Success,
    NotFound,
    TokenLimitReached
}

public sealed record AiChatSendResult(AiChatSendStatus Status, AiChatResponseDto? Response = null);
