using System.ComponentModel.DataAnnotations;

namespace Poo_HMS.Application.Goals.DTOs;

public class SaveUserGoalRequestDto
{
    [Range(1, int.MaxValue)]
    public int GoalID { get; set; }

    [Range(typeof(decimal), "20", "300")]
    public decimal? TargetWeightKg { get; set; }

}
