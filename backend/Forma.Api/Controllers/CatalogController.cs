using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController, Route("api")]
public class CatalogController(StoreDb db) : ControllerBase
{
    IQueryable<Product> Active => db.Products.AsNoTracking().Include(p => p.Category).Include(p => p.Variants)
        .Where(p => p.IsActive && p.Variants.Any(v => v.IsActive));

    [HttpGet("products")]
    public async Task<IActionResult> Products([FromQuery] ProductQuery query)
    {
        string[] allowed = ["search", "maxWidth", "sort", "page", "pageSize", "category"];
        if (Request.Query.Any(p => !allowed.Contains(p.Key, StringComparer.OrdinalIgnoreCase)
            || p.Value.Count != 1 || string.IsNullOrWhiteSpace(p.Value[0]) && !p.Key.Equals("search", StringComparison.OrdinalIgnoreCase)))
            return BadRequest(new ApiError("Sprawdź parametry katalogu."));
        var items = Active;
        if (query.Search?.Trim() is { Length: > 0 } text)
        {
            var pattern = "%" + text.Replace("!", "!!").Replace("%", "!%").Replace("_", "!_") + "%";
            // Polish letters must match even when the database uses the C locale.
            items = items.Where(p => EF.Functions.ILike(EF.Functions.Collate(p.Name, "pg_unicode_fast"), pattern, "!"));
        }
        if (query.Category != null) items = items.Where(p => p.Category.Slug == query.Category);
        if (query.MaxWidth is double max) items = items.Where(p => p.WidthCm <= max);
        var totalItems = await items.CountAsync();
        var sorted = query.Sort switch {
            "price-asc" => items.OrderBy(p => p.PriceInGrosze),
            "price-desc" => items.OrderByDescending(p => p.PriceInGrosze),
            _ => items.OrderBy(p => p.Position)
        };
        var page = query.Page;
        var pageSize = query.PageSize;
        var rows = await sorted.ThenBy(p => p.Id).Skip((page-1)*pageSize).Take(pageSize).ToListAsync();
        return Ok(new { items = rows.Select(p => ProductDto.From(p)), page, pageSize, totalItems,
            totalPages = (int)Math.Ceiling((double)totalItems / pageSize) });
    }

    [HttpGet("products/{slug}")]
    public async Task<IActionResult> ProductDetails(string slug)
    {
        var item = await Active.SingleOrDefaultAsync(p => p.Slug == slug);
        return item == null ? NotFound(new ApiError("Nie znaleziono mebla.")) : Ok(ProductDto.From(item));
    }

    [HttpGet("categories")]
    public async Task<IActionResult> Categories() =>
        Ok(await db.Categories.OrderBy(c => c.Name).Select(c => new CategoryDto(c.Slug, c.Name)).ToListAsync());

    [HttpGet("categories/{slug}")]
    public async Task<IActionResult> CategoryDetails(string slug)
    {
        var item = await db.Categories.SingleOrDefaultAsync(c => c.Slug == slug);
        return item == null ? NotFound(new ApiError("Nie znaleziono kategorii.")) : Ok(new CategoryDto(item.Slug, item.Name));
    }
}
