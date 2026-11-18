using System.Text.Json;
using Poo_HMS.Application.Chat.DTOs;
using Poo_HMS.Application.Chat.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.Chat.Services;

public class AiChatConversationService : IAiChatConversationService
{
    private const int MaxConversationTokens = 50_000;
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    private readonly IAiChatConversationRepository _repository;
    private readonly IAiChatService _aiChatService;

    public AiChatConversationService(IAiChatConversationRepository repository, IAiChatService aiChatService)
    {
        _repository = repository;
        _aiChatService = aiChatService;
    }

    public async Task<IReadOnlyList<AiChatConversationDto>> GetConversationsAsync(
        int userId, CancellationToken cancellationToken = default)
    {
        var conversations = await _repository.GetForUserAsync(userId, cancellationToken);
        return conversations.Select(conversation => new AiChatConversationDto
        {
            ConversationId = conversation.AiChatConversationID,
            Title = conversation.Title,
            TotalTokens = conversation.TotalTokens,
            TokenLimitReached = conversation.TotalTokens >= MaxConversationTokens,
            UpdatedAt = conversation.UpdatedAt
        }).ToList();
    }

    public async Task<AiChatConversationDetailDto?> GetConversationAsync(
        int userId, long conversationId, CancellationToken cancellationToken = default)
    {
        var conversation = await _repository.GetForUserAsync(userId, conversationId, false, cancellationToken);
        if (conversation is null)
        {
            return null;
        }

        return new AiChatConversationDetailDto
        {
            ConversationId = conversation.AiChatConversationID,
            Title = conversation.Title,
            TotalTokens = conversation.TotalTokens,
            TokenLimitReached = conversation.TotalTokens >= MaxConversationTokens,
            UpdatedAt = conversation.UpdatedAt,
            Messages = JsonSerializer.Deserialize<List<AiChatMessageDto>>(conversation.MessagesJson, JsonOptions) ?? []
        };
    }

    public async Task<bool> DeleteConversationAsync(
        int userId, long conversationId, CancellationToken cancellationToken = default)
    {
        var conversation = await _repository.GetForUserAsync(userId, conversationId, true, cancellationToken);
        if (conversation is null)
        {
            return false;
        }

        _repository.Remove(conversation);
        await _repository.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<AiChatSendResult> SendMessageAsync(
        int userId, AiChatRequestDto request, CancellationToken cancellationToken = default)
    {
        AiChatConversation? conversation = null;
        List<AiChatMessageDto> messages = [];
        if (request.ConversationId.HasValue)
        {
            conversation = await _repository.GetForUserAsync(userId, request.ConversationId.Value, true, cancellationToken);
            if (conversation is null)
            {
                return new(AiChatSendStatus.NotFound);
            }

            if (conversation.TotalTokens >= MaxConversationTokens)
            {
                return new(AiChatSendStatus.TokenLimitReached);
            }

            messages = JsonSerializer.Deserialize<List<AiChatMessageDto>>(conversation.MessagesJson, JsonOptions) ?? [];
        }

        messages.Add(new AiChatMessageDto { Role = "user", Content = request.Content.Trim() });
        var result = await _aiChatService.GetReplyAsync(userId, messages, cancellationToken);
        messages.Add(new AiChatMessageDto { Role = "assistant", Content = result.Reply });

        var totalTokens = (int)Math.Min(int.MaxValue, (long)(conversation?.TotalTokens ?? 0) + result.TokenCount);
        var now = DateTime.UtcNow;
        if (conversation is null)
        {
            conversation = new AiChatConversation
            {
                UserID = userId,
                Title = CreateTitle(request.Content),
                CreatedAt = now
            };
            await _repository.AddAsync(conversation, cancellationToken);
        }

        conversation.MessagesJson = JsonSerializer.Serialize(messages, JsonOptions);
        conversation.TotalTokens = totalTokens;
        conversation.UpdatedAt = now;
        await _repository.SaveChangesAsync(cancellationToken);

        return new(AiChatSendStatus.Success, new AiChatResponseDto
        {
            Success = true,
            Message = "Đã nhận được câu trả lời.",
            Reply = result.Reply,
            ConversationId = conversation.AiChatConversationID,
            TotalTokens = totalTokens,
            TokenLimitReached = totalTokens >= MaxConversationTokens
        });
    }

    private static string CreateTitle(string content)
    {
        var normalized = string.Join(' ', content.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries));
        return normalized.Length <= 200 ? normalized : normalized[..197] + "...";
    }
}
