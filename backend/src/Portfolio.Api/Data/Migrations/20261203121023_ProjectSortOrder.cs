using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Portfolio.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class ProjectSortOrder : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "SortOrder",
                table: "Projects",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            // Existing projects keep the order they had (most recent first): 0, 1, 2…
            migrationBuilder.Sql("""
                UPDATE "Projects" AS p
                SET "SortOrder" = ranked.position
                FROM (SELECT "Id", ROW_NUMBER() OVER (ORDER BY "CreatedAt" DESC) - 1 AS position FROM "Projects") AS ranked
                WHERE p."Id" = ranked."Id";
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "SortOrder",
                table: "Projects");
        }
    }
}
