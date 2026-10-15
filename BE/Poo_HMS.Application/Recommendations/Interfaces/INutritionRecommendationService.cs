using Poo_HMS.Application.Nutrition.DTOs;
using Poo_HMS.Application.Recommendations.DTOs;

namespace Poo_HMS.Application.Nutrition.Interfaces;

public interface INutritionRecommendationService
{
    Task<RecommendationResultDto> RecommendAsync(RecommendationRequestDto request, CancellationToken cancellationToken = default);
}