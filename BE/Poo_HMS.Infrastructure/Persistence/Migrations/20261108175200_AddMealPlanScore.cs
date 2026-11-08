using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Poo_HMS.Infrastructure.Persistence;

#nullable disable

namespace Poo_HMS.Infrastructure.Persistence.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20261108175200_AddMealPlanScore")]
public partial class AddMealPlanScore : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<decimal>(
            name: "MealPlanScore",
            table: "MealPlans",
            type: "decimal(5,2)",
            precision: 5,
            scale: 2,
            nullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "MealPlanScore",
            table: "MealPlans");
    }
}
