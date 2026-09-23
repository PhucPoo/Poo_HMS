namespace Poo_HMS.Application.Nutrition.DTOs;

public class ConsumptionItemDto
{
    public int FoodID { get; set; }
    public decimal Quantity { get; set; } = 1; // multiplier for portion
}
