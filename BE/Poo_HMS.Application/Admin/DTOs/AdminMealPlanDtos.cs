namespace Poo_HMS.Application.Admin.DTOs;

public class AdminMealPlanDetailItemDto
{
    public int MealPlanDetailID { get; set; }
    public int MealPlanID { get; set; }
    public int FoodID { get; set; }
    public string? FoodName { get; set; }
    public string? FoodImage { get; set; }
    public string MealType { get; set; } = null!;
    public decimal Quantity { get; set; }
    public decimal? Calories { get; set; }
    public decimal? Protein { get; set; }
    public decimal? Carb { get; set; }
    public decimal? Fat { get; set; }
}

public class AdminMealPlanItemDto
{
    public int MealPlanID { get; set; }
    public int UserID { get; set; }
    public string? UserName { get; set; }
    public string? UserEmail { get; set; }
    public string? UserAvatar { get; set; }
    public DateOnly PlanDate { get; set; }
    public decimal TotalCalories { get; set; }
    public decimal TotalProtein { get; set; }
    public decimal TotalCarb { get; set; }
    public decimal TotalFat { get; set; }
    public decimal? MealPlanScore { get; set; }
    public string? Notes { get; set; }
    public string Status { get; set; } = "Pending";
    public string? RejectionReason { get; set; }
    public DateTime CreatedAt { get; set; }
    public int TotalItems { get; set; }
    public List<AdminMealPlanDetailItemDto>? Details { get; set; }
}

public class AdminMealPlanResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public List<AdminMealPlanItemDto>? Items { get; set; }
    public AdminMealPlanItemDto? Data { get; set; }
}
