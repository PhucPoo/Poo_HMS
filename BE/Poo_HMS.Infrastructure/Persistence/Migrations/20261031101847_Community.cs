using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Poo_HMS.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class Community : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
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

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "RoleID",
                keyValue: 1,
                column: "CreatedAt",
                value: new DateTime(2026, 10, 27, 15, 2, 3, 419, DateTimeKind.Utc).AddTicks(4245));

            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "RoleID",
                keyValue: 2,
                column: "CreatedAt",
                value: new DateTime(2026, 10, 27, 15, 2, 3, 419, DateTimeKind.Utc).AddTicks(4249));

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "UserID",
                keyValue: 1,
                columns: new[] { "CreatedAt", "PasswordHash" },
                values: new object[] { new DateTime(2026, 10, 27, 15, 2, 3, 421, DateTimeKind.Utc).AddTicks(323), "$2a$11$5WXDQoCDxlQ51zy15PBf9..vrfaCMa93rsVfEffgkSn/6Z0BcFoTq" });
        }
    }
}
