using Poo_HMS.Application.Chat.DTOs;
using Poo_HMS.Application.Chat.Interfaces;
using Poo_HMS.Domain.Entities;
using Poo_HMS.Infrastructure.Repositories.Interfaces;

namespace Poo_HMS.Application.Chat.Services;

public class AiChatSuggestionService : IAiChatSuggestionService
{
    private readonly IHealthProfileRepository _healthProfileRepository;

    public AiChatSuggestionService(IHealthProfileRepository healthProfileRepository)
    {
        _healthProfileRepository = healthProfileRepository;
    }

    public async Task<IReadOnlyList<string>> GetSuggestionsAsync(
        int userId,
        CancellationToken cancellationToken = default)
    {
        var diseases = await _healthProfileRepository.GetUserDiseasesAsync(userId, cancellationToken);
        var allergies = await _healthProfileRepository.GetUserAllergiesAsync(userId, cancellationToken);
        var suggestions = new List<string>();

        foreach (var disease in diseases.Select(item => item.Disease.DiseaseName).Take(2))
        {
            suggestions.Add($"Tôi bị {disease}, nên ăn món nào trong bữa sáng?");
            suggestions.Add($"Người bị {disease} cần chú ý chất dinh dưỡng nào?");
        }

        foreach (var allergy in allergies.Select(item => item.Allergy.Name).Take(2))
        {
            suggestions.Add($"Tôi dị ứng {allergy}, món nào an toàn cho tôi?");
            suggestions.Add($"Cần tránh nguyên liệu nào nếu dị ứng {allergy}?");
        }

        suggestions.AddRange(
        [
            "Món nào giàu chất xơ và ít calo?",
            "Món nào nhiều canxi hoặc sắt?",
            "Phân biệt các danh mục món ăn giúp tôi",
            "Gợi ý món bữa trưa phù hợp với hồ sơ sức khỏe của tôi"
        ]);

        return suggestions.Distinct().Take(8).ToList();
    }
}
