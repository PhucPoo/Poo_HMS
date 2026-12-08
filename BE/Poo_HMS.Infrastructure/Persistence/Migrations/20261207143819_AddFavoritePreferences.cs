using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Poo_HMS.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddFavoritePreferences : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_FavoriteFoods_UserID_FoodID",
                table: "FavoriteFoods");

            migrationBuilder.AlterColumn<int>(
                name: "FoodID",
                table: "FavoriteFoods",
                type: "int",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AddColumn<string>(
                name: "NormalizedPreferenceName",
                table: "FavoriteFoods",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: true,
                collation: "Latin1_General_100_BIN2");

            migrationBuilder.AddColumn<string>(
                name: "PreferenceName",
                table: "FavoriteFoods",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_FavoriteFoods_UserID_FoodID",
                table: "FavoriteFoods",
                columns: new[] { "UserID", "FoodID" },
                unique: true,
                filter: "[FoodID] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_FavoriteFoods_UserID_NormalizedPreferenceName",
                table: "FavoriteFoods",
                columns: new[] { "UserID", "NormalizedPreferenceName" },
                unique: true,
                filter: "[NormalizedPreferenceName] IS NOT NULL");

            migrationBuilder.AddCheckConstraint(
                name: "CK_FavoriteFoods_Kind",
                table: "FavoriteFoods",
                sql: "([FoodID] IS NOT NULL AND [PreferenceName] IS NULL AND [NormalizedPreferenceName] IS NULL) OR ([FoodID] IS NULL AND [PreferenceName] IS NOT NULL AND [NormalizedPreferenceName] IS NOT NULL)");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("IF EXISTS (SELECT 1 FROM FavoriteFoods WHERE FoodID IS NULL) THROW 50000, 'Remove or migrate favorite preferences before reverting this migration.', 1;");
            migrationBuilder.DropIndex(
                name: "IX_FavoriteFoods_UserID_FoodID",
                table: "FavoriteFoods");

            migrationBuilder.DropIndex(
                name: "IX_FavoriteFoods_UserID_NormalizedPreferenceName",
                table: "FavoriteFoods");

            migrationBuilder.DropCheckConstraint(
                name: "CK_FavoriteFoods_Kind",
                table: "FavoriteFoods");

            migrationBuilder.DropColumn(
                name: "NormalizedPreferenceName",
                table: "FavoriteFoods");

            migrationBuilder.DropColumn(
                name: "PreferenceName",
                table: "FavoriteFoods");

            migrationBuilder.AlterColumn<int>(
                name: "FoodID",
                table: "FavoriteFoods",
                type: "int",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_FavoriteFoods_UserID_FoodID",
                table: "FavoriteFoods",
                columns: new[] { "UserID", "FoodID" },
                unique: true);
        }
    }
}
