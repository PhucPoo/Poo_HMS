namespace Poo_HMS.Application.Foods.DTOs;

public class FoodCategoryDto
{
    public int CategoryID { get; set; }
    public string CategoryName { get; set; } = null!;
    public string? Description { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateFoodCategoryRequestDto
{
    public string CategoryName { get; set; } = null!;
    public string? Description { get; set; }
}
