namespace Poo_HMS.Application.Foods.DTOs;

public class FoodFilterDto
{
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 6;
    public string? Keyword { get; set; }
    public int? CategoryID { get; set; }
    public string? MealType { get; set; }
    public decimal? MinCalories { get; set; }
    public decimal? MaxCalories { get; set; }
    public decimal? MinProtein { get; set; }
    public decimal? MaxProtein { get; set; }
    public decimal? MinCarb { get; set; }
    public decimal? MaxCarb { get; set; }
    public decimal? MinFat { get; set; }
    public decimal? MaxFat { get; set; }
    public string? DietType { get; set; }
    public string? HealthGoal { get; set; }
    public string? Difficulty { get; set; }
    public int? MaxCookingTime { get; set; }
    public bool? IsActive { get; set; }
}
