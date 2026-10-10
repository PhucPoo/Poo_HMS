namespace Poo_HMS.Application.Admin.DTOs;

public class DashboardMetricsDto
{
    public int TotalUsers { get; set; }
    public int TotalFoods { get; set; }
    public int TotalMealPlans { get; set; }
    public int ActiveUsers { get; set; }
    public decimal RetentionRate { get; set; }
    public int NewUsersThisMonth { get; set; }
    public int NewFoodsThisMonth { get; set; }
    public int NewMealPlansThisMonth { get; set; }
}

public class TopUsedFoodDto
{
    public int Rank { get; set; }
    public int FoodID { get; set; }
    public string FoodName { get; set; } = null!;
    public string? Image { get; set; }
    public string? CategoryName { get; set; }
    public decimal Calories { get; set; }
    public decimal Protein { get; set; }
    public decimal Carb { get; set; }
    public decimal Fat { get; set; }
    public int UsageCount { get; set; }
}

public class AdminDashboardResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public DashboardMetricsDto? Metrics { get; set; }
    public List<TopUsedFoodDto>? TopFoods { get; set; }
}
