using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Poo_HMS.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddDietaryProfile : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "RoleID",
                keyValue: 1,
                column: "CreatedAt",
                value: new DateTime(2026, 10, 31, 11, 11, 39, 112, DateTimeKind.Utc).AddTicks(5242));

            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "RoleID",
                keyValue: 2,
                column: "CreatedAt",
                value: new DateTime(2026, 10, 31, 11, 11, 39, 112, DateTimeKind.Utc).AddTicks(5245));

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserID",
                keyValue: 1,
                columns: new[] { "CreatedAt", "PasswordHash" },
                values: new object[] { new DateTime(2026, 10, 31, 11, 11, 39, 114, DateTimeKind.Utc).AddTicks(2416), "$2a$11$1.FDmWOtgwrSA0pGtJlR/uxcWP31iqvDfsdlMYaiqpsnJL5H2bdyK" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "RoleID",
                keyValue: 1,
                column: "CreatedAt",
                value: new DateTime(2026, 10, 31, 10, 18, 46, 423, DateTimeKind.Utc).AddTicks(1274));

            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "RoleID",
                keyValue: 2,
                column: "CreatedAt",
                value: new DateTime(2026, 10, 31, 10, 18, 46, 423, DateTimeKind.Utc).AddTicks(1276));

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserID",
                keyValue: 1,
                columns: new[] { "CreatedAt", "PasswordHash" },
                values: new object[] { new DateTime(2026, 10, 31, 10, 18, 46, 424, DateTimeKind.Utc).AddTicks(5068), "$2a$11$uSPIxysIoyTUDEEXDHd.Pug83ABFjZVAUCVX4/NpMZ.FrfDNWIQtK" });
        }
    }
}
