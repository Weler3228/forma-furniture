using Microsoft.EntityFrameworkCore;
using Npgsql;

public class OrderService(StoreDb db)
{
    public record Delivery(string Id, string Label, int Cost);
    public static readonly Delivery[] Options = [
        new("courier", "Dostawa kurierem", 4900),
        new("carry", "Dostawa z wniesieniem", 12900),
        new("pickup", "Odbiór osobisty", 0)
    ];

    public async Task<Order?> Create(NewOrder request, string? userId)
    {
        var cost = Options.SingleOrDefault(d => d.Id == request.Delivery)?.Cost ?? -1;
        if (cost < 0 || request.RequestId == Guid.Empty || request.Items is not { Length: > 0 and <= 100 }
            || request.Items.Any(i => i == null || string.IsNullOrWhiteSpace(i.ProductId)
                || string.IsNullOrWhiteSpace(i.VariantId) || i.Quantity is < 1 or > 1000)
            || request.Items.DistinctBy(i => i.VariantId).Count() != request.Items.Length)
            return null;

        var order = new Order { RequestId = request.RequestId, UserId = userId,
            Delivery = request.Delivery, DeliveryCost = cost, TotalInGrosze = cost };
        await using var tx = await db.Database.BeginTransactionAsync();
        db.Orders.Add(order);
        try
        {
            // Reserve the unique request ID before touching stock.
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException e) when (e.InnerException is PostgresException { SqlState: "23505" })
        {
            await tx.RollbackAsync();
            db.ChangeTracker.Clear();
            var existing = await db.Orders.Include(o => o.Items).SingleAsync(o => o.RequestId == request.RequestId);
            if (existing.UserId != userId || existing.Delivery != request.Delivery ||
                existing.Items.Count != request.Items.Length ||
                !request.Items.All(i => existing.Items.Any(line => line.VariantId == i.VariantId && line.Quantity == i.Quantity)))
                return null;
            return existing;
        }

        // Stable lock order avoids deadlocks when baskets overlap.
        foreach (var item in request.Items.OrderBy(i => i.VariantId, StringComparer.Ordinal))
        {
            var changed = await db.Variants.Where(v => v.Id == item.VariantId && v.ProductId == item.ProductId
                && v.IsActive && v.StockQuantity >= item.Quantity)
                .ExecuteUpdateAsync(set => set.SetProperty(v => v.StockQuantity, v => v.StockQuantity - item.Quantity));
            if (changed != 1) return null;
            var product = await db.Products.AsNoTracking().Include(p => p.Variants)
                .SingleOrDefaultAsync(p => p.Id == item.ProductId && p.IsActive);
            if (product == null) return null;
            var variant = product.Variants.Single(v => v.Id == item.VariantId);
            var price = (long)product.PriceInGrosze + variant.AdditionalPriceInGrosze;
            order.Items.Add(new OrderItem { VariantId = variant.Id, VariantName = variant.Name,
                ProductName = product.Name, UnitPriceInGrosze = price, Quantity = item.Quantity });
            order.TotalInGrosze += price * item.Quantity;
        }
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return order;
    }
}
