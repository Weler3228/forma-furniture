using System.ComponentModel.DataAnnotations;

public record CategoryDto(string Slug, string Name);
public record VariantDto(string Id, string Name, string Material, string Color,
    int StockQuantity, int AdditionalPriceInGrosze, bool IsActive);
public record ProductDto(string Id, string Slug, string Name, string Description, CategoryDto Category,
    int PriceInGrosze, int WidthCm, int DepthCm, int HeightCm, string ImageUrl, string Alt,
    string? ImageFormat, bool IsActive, IEnumerable<VariantDto> Variants)
{
    public static ProductDto From(Product p, bool admin = false) => new(
        p.Id, p.Slug, p.Name, p.Description, new(p.Category.Slug, p.Category.Name),
        p.PriceInGrosze, p.WidthCm, p.DepthCm, p.HeightCm, p.ImageUrl, p.Alt, p.ImageFormat, p.IsActive,
        p.Variants.Where(v => admin || v.IsActive).OrderBy(v => v.Id)
            .Select(v => new VariantDto(v.Id, v.Name, v.Material, v.Color, v.StockQuantity,
                v.AdditionalPriceInGrosze, v.IsActive)));
}

public class ProductQuery
{
    [MaxLength(120)] public string? Search { get; set; }
    [MaxLength(80)] public string? Category { get; set; }
    [Range(0.001, 100000)] public double? MaxWidth { get; set; }
    [RegularExpression("price-asc|price-desc")] public string? Sort { get; set; }
    [Range(1,1000000)] public int Page { get; set; } = 1;
    [Range(1,100)] public int PageSize { get; set; } = 12;
}
