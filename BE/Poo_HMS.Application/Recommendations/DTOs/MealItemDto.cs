namespace Poo_HMS.Application.Recommendations.DTOs
{
    public class MealItemDto
    {
        public string Name { get; set; } = string.Empty;
        public decimal Quantity { get; set; } = 1m;
        public string Unit { get; set; } = "serving";
        public decimal? Calories { get; set; }
        public decimal? Protein { get; set; }
        public decimal? Carbs { get; set; }
        public decimal? Fat { get; set; }
    }
}
