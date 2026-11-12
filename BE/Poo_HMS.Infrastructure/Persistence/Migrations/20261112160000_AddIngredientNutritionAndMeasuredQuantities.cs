using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Poo_HMS.Infrastructure.Persistence;

#nullable disable

namespace Poo_HMS.Infrastructure.Persistence.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20261112160000_AddIngredientNutritionAndMeasuredQuantities")]
public partial class AddIngredientNutritionAndMeasuredQuantities : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<decimal>(
            name: "CaloriesPer100g",
            table: "Ingredients",
            type: "decimal(8,2)",
            precision: 8,
            scale: 2,
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "NutritionSource",
            table: "Ingredients",
            type: "nvarchar(200)",
            maxLength: 200,
            nullable: true);

        migrationBuilder.AlterColumn<decimal>(
            name: "Quantity",
            table: "FoodIngredients",
            type: "decimal(10,2)",
            precision: 10,
            scale: 2,
            nullable: true,
            oldClrType: typeof(decimal),
            oldType: "decimal(10,2)",
            oldPrecision: 10,
            oldScale: 2);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "CaloriesPer100g",
            table: "Ingredients");

        migrationBuilder.DropColumn(
            name: "NutritionSource",
            table: "Ingredients");

        migrationBuilder.Sql("UPDATE FoodIngredients SET Quantity = 0 WHERE Quantity IS NULL;");

        migrationBuilder.AlterColumn<decimal>(
            name: "Quantity",
            table: "FoodIngredients",
            type: "decimal(10,2)",
            precision: 10,
            scale: 2,
            nullable: false,
            oldClrType: typeof(decimal),
            oldType: "decimal(10,2)",
            oldPrecision: 10,
            oldScale: 2,
            oldNullable: true);
    }
}
