using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace canvasBid.Migrations
{
    /// <inheritdoc />
    public partial class BaselineExistingSchema : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "status",
                table: "AspNetUsers",
                newName: "Status");

            migrationBuilder.AddColumn<int>(
                name: "StatusInt",
                table: "AspNetUsers",
                type: "int",
                nullable: true);

            migrationBuilder.Sql(
                "UPDATE AspNetUsers SET StatusInt = CASE Status " +
                "WHEN 'Pending' THEN 0 " +
                "WHEN 'Approved' THEN 1 " +
                "WHEN 'Rejected' THEN 2 " +
                "ELSE 0 END");

            migrationBuilder.DropColumn(
                name: "Status",
                table: "AspNetUsers");

            migrationBuilder.RenameColumn(
                name: "StatusInt",
                table: "AspNetUsers",
                newName: "Status");

            migrationBuilder.AlterColumn<int>(
                name: "Status",
                table: "AspNetUsers",
                type: "int",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.AddColumn<int>(
                name: "ArtworkId",
                table: "Tags",
                type: "int",
                nullable: true);

            migrationBuilder.Sql(
                "UPDATE t SET ArtworkId = x.ArtworkId " +
                "FROM Tags t " +
                "JOIN (SELECT TagId, MIN(ArtworkId) AS ArtworkId FROM ArtworkTags GROUP BY TagId) x " +
                "ON t.tagId = x.TagId");

            migrationBuilder.Sql(
                "IF EXISTS (SELECT 1 FROM Artwork) " +
                "UPDATE Tags SET ArtworkId = (SELECT TOP 1 artworkId FROM Artwork ORDER BY artworkId) " +
                "WHERE ArtworkId IS NULL");

            migrationBuilder.AlterColumn<int>(
                name: "ArtworkId",
                table: "Tags",
                type: "int",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Tags_ArtworkId",
                table: "Tags",
                column: "ArtworkId");

            migrationBuilder.AddForeignKey(
                name: "FK_Tags_Artwork_ArtworkId",
                table: "Tags",
                column: "ArtworkId",
                principalTable: "Artwork",
                principalColumn: "artworkId",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Tags_Artwork_ArtworkId",
                table: "Tags");

            migrationBuilder.DropIndex(
                name: "IX_Tags_ArtworkId",
                table: "Tags");

            migrationBuilder.DropColumn(
                name: "ArtworkId",
                table: "Tags");

            migrationBuilder.AddColumn<string>(
                name: "status",
                table: "AspNetUsers",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.Sql(
                "UPDATE AspNetUsers SET status = CASE Status " +
                "WHEN 0 THEN 'Pending' " +
                "WHEN 1 THEN 'Approved' " +
                "WHEN 2 THEN 'Rejected' " +
                "ELSE 'Pending' END");

            migrationBuilder.DropColumn(
                name: "Status",
                table: "AspNetUsers");

            migrationBuilder.RenameColumn(
                name: "status",
                table: "AspNetUsers",
                newName: "Status");
        }
    }
}
