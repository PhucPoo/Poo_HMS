namespace Poo_HMS.Infrastructure.ExternalServices;

public sealed record OllamaChatMessage(string Role, string Content);

public interface IOllamaClient
{
    string ChatModel { get; }
    string EmbeddingModel { get; }

    Task<string> ChatAsync(
        IReadOnlyList<OllamaChatMessage> messages,
        bool jsonFormat,
        bool think = false,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<float[]>> EmbedAsync(
        IReadOnlyList<string> input,
        CancellationToken cancellationToken = default);
}
