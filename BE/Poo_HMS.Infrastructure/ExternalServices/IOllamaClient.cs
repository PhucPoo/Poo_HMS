namespace Poo_HMS.Infrastructure.ExternalServices;

public sealed record OllamaChatMessage(string Role, string Content);
public sealed record OllamaChatResult(string Content, int PromptTokenCount, int CompletionTokenCount);

public interface IOllamaClient
{
    string ChatModel { get; }
    string EmbeddingModel { get; }

    Task<OllamaChatResult> ChatAsync(
        IReadOnlyList<OllamaChatMessage> messages,
        bool jsonFormat,
        bool think = false,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<float[]>> EmbedAsync(
        IReadOnlyList<string> input,
        CancellationToken cancellationToken = default);
}
