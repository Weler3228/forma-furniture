using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[Authorize(Roles = "Admin"), ApiController, Route("api/admin")]
public class AdminController(StoreDb db) : ControllerBase
{
    [HttpGet("products")]
    public async Task<IActionResult> Products()
    {
        var items = await db.Products.AsNoTracking().Include(p => p.Category).Include(p => p.Variants)
            .OrderBy(p => p.Position).ToListAsync();
        return Ok(items.Select(p => ProductDto.From(p, true)));
    }

    [HttpPost("products")]
    public Task<IActionResult> Create(ProductInput input) => Save(null, input);

    [HttpPut("products/{id}")]
    public Task<IActionResult> Update(string id, ProductInput input) => Save(id, input);

    async Task<IActionResult> Save(string? id, ProductInput input)
    {
        var category = await db.Categories.FindAsync(input.CategoryId);
        if (category == null || input.Variants is not {Length: > 0 and <= 50}
            || input.Variants.Any(v => v == null)
            || input.Variants.DistinctBy(v => v.Name).Count() != input.Variants.Length
            || input.IsActive && !input.Variants.Any(v => v.IsActive))
            return BadRequest(new ApiError("Sprawdź kategorię i warianty."));
        var product = id == null ? new Product { Id = Guid.NewGuid().ToString("N") }
            : await db.Products.Include(p => p.Variants).SingleOrDefaultAsync(p => p.Id == id);
        if (product == null) return NotFound(new ApiError("Nie znaleziono produktu."));
        product.Category = category;
        product.Name = input.Name;
        product.Slug = input.Slug;
        product.Description = input.Description;
        product.PriceInGrosze = input.PriceInGrosze;
        product.WidthCm = input.WidthCm;
        product.HeightCm = input.HeightCm;
        product.DepthCm = input.DepthCm;
        product.ImageUrl = input.ImageUrl;
        product.Alt = input.Alt;
        product.IsActive = input.IsActive;
        product.UpdatedAt = DateTime.UtcNow;
        foreach (var old in product.Variants) old.IsActive = false;
        foreach (var v in input.Variants)
        {
            var variant = product.Variants.FirstOrDefault(x => x.Id == v.Id);
            if (variant == null)
            {
                if (v.Id != null) return BadRequest(new ApiError("Nieznany wariant."));
                variant = new ProductVariant { Id = Guid.NewGuid().ToString("N"), StockQuantity = v.StockQuantity };
                product.Variants.Add(variant);
            }
            variant.Name = v.Name;
            variant.Color = v.Color;
            variant.Material = v.Material;
            variant.AdditionalPriceInGrosze = v.AdditionalPriceInGrosze;
            variant.IsActive = v.IsActive;
        }
        if (id == null) db.Products.Add(product);
        try { await db.SaveChangesAsync(); }
        catch (DbUpdateException e) when (e.InnerException is Npgsql.PostgresException { SqlState: "23505" })
        {
            return Conflict(new ApiError("Adres lub nazwa wariantu są już zajęte."));
        }
        return Ok(ProductDto.From(product, true));
    }

    [HttpDelete("products/{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        var count = await db.Products.Where(p => p.Id == id).ExecuteUpdateAsync(set =>
            set.SetProperty(p => p.IsActive, false).SetProperty(p => p.UpdatedAt, DateTime.UtcNow));
        return count == 0 ? NotFound(new ApiError("Nie znaleziono produktu.")) : NoContent();
    }

    [HttpPut("products/{id}/stock")]
    public async Task<IActionResult> Stock(string id, StockInput input)
    {
        var count = await db.Variants.Where(v => v.ProductId == id && v.Id == input.VariantId)
            .ExecuteUpdateAsync(set => set.SetProperty(v => v.StockQuantity, input.StockQuantity));
        return count == 0 ? NotFound(new ApiError("Nie znaleziono wariantu.")) : NoContent();
    }

    [HttpGet("orders")]
    public async Task<IActionResult> Orders()
    {
        var orders = await db.Orders.AsNoTracking().Include(o => o.Items).OrderByDescending(o => o.CreatedAt).ToListAsync();
        return Ok(orders.Select(OrderDto.From));
    }

    [HttpPut("orders/{id:guid}/status")]
    public async Task<IActionResult> Status(Guid id, StatusInput input)
    {
        if (!Enum.GetNames<OrderStatus>().Contains(input.Status))
            return BadRequest(new ApiError("Nieznany status."));
        var status = Enum.Parse<OrderStatus>(input.Status);
        var count = await db.Orders.Where(o => o.Id == id).ExecuteUpdateAsync(set => set.SetProperty(o => o.Status, status));
        return count == 0 ? NotFound(new ApiError("Nie znaleziono zamówienia.")) : NoContent();
    }
}
