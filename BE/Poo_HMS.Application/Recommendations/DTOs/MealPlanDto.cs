namespace Poo_HMS.Application.Recommendations.DTOs
{
    public class MealPlanDto
    {
        public string MealType { get; set; } = string.Empty;
        public List<MealItemDto> Items { get; set; } = new();
        public decimal Calories { get; set; }
        public decimal Protein { get; set; }
        public decimal Carbs { get; set; }
        public decimal Fat { get; set; }
        public string? Notes { get; set; }
    }
}
