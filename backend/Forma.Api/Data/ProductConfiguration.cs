using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

public class ProductConfiguration : IEntityTypeConfiguration<Product>
{
    public void Configure(EntityTypeBuilder<Product> b)
    {
        b.HasIndex(p => p.Slug).IsUnique();
        b.HasIndex(p => p.CategoryId);
        b.HasIndex(p => new { p.IsActive, p.Position });
        b.ToTable(t => t.HasCheckConstraint("product_bounds",
            "\"PriceInGrosze\" > 0 AND \"WidthCm\" > 0 AND \"DepthCm\" > 0 AND \"HeightCm\" > 0"));
    }
}

public class VariantConfiguration : IEntityTypeConfiguration<ProductVariant>
{
    public void Configure(EntityTypeBuilder<ProductVariant> b)
    {
        b.HasIndex(v => new { v.ProductId, v.Name }).IsUnique();
        b.ToTable(t => t.HasCheckConstraint("stock_bounds",
            "\"StockQuantity\" >= 0 AND \"AdditionalPriceInGrosze\" >= 0"));
    }
}
