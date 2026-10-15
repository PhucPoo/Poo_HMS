namespace Poo_HMS.Application.Recommendations.DTOs
{
    public class RecommendationResultDto
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public List<MealPlanDto>? Plans { get; set; }
    }
}
