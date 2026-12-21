using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController, Route("api/orders")]
public class OrdersController(StoreDb db, OrderService service) : ControllerBase
{
    string? UserId => User.FindFirstValue(ClaimTypes.NameIdentifier);

    [HttpPost]
    public async Task<IActionResult> Create(NewOrder input)
    {
        if (input.Items is not { Length: > 0 }) return BadRequest(new ApiError("Koszyk jest pusty."));
        var order = await service.Create(input, UserId);
        return order == null
            ? Conflict(new ApiError("Sprawdź warianty i dostępne ilości w koszyku."))
            : Ok(OrderDto.From(order));
    }

    [Authorize, HttpGet("my")]
    public async Task<IActionResult> Mine()
    {
        var orders = await db.Orders.AsNoTracking().Include(o => o.Items).Where(o => o.UserId == UserId)
            .OrderByDescending(o => o.CreatedAt).ToListAsync();
        return Ok(orders.Select(OrderDto.From));
    }

    [Authorize, HttpGet("{id:guid}")]
    public async Task<IActionResult> Details(Guid id)
    {
        var order = await db.Orders.AsNoTracking().Include(o => o.Items)
            .SingleOrDefaultAsync(o => o.Id == id && o.UserId == UserId);
        return order == null ? NotFound(new ApiError("Nie znaleziono zamówienia.")) : Ok(OrderDto.From(order));
    }
}
