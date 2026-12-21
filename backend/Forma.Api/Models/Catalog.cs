public class Category
{
    public string Id { get; set; } = "";
    public string Slug { get; set; } = "";
    public string Name { get; set; } = "";
}

public class Product
{
    public string Id { get; set; } = "";
    public string Slug { get; set; } = "";
    public string Name { get; set; } = "";
    public string Description { get; set; } = "";
    public string CategoryId { get; set; } = "";
    public Category Category { get; set; } = null!;
    public int PriceInGrosze { get; set; }
    public int WidthCm { get; set; }
    public int DepthCm { get; set; }
    public int HeightCm { get; set; }
    public string ImageUrl { get; set; } = "";
    public string Alt { get; set; } = "";
    public string? ImageFormat { get; set; }
    public int Position { get; set; } = 100;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public List<ProductVariant> Variants { get; set; } = [];
}

public class ProductVariant
{
    public string Id { get; set; } = "";
    public string ProductId { get; set; } = "";
    public string Name { get; set; } = "";
    public string Material { get; set; } = "";
    public string Color { get; set; } = "";
    public int StockQuantity { get; set; }
    public int AdditionalPriceInGrosze { get; set; }
    public bool IsActive { get; set; } = true;
}
