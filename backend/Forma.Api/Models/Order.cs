using Microsoft.AspNetCore.Identity;

public class ApplicationUser : IdentityUser { }

public enum OrderStatus { New, Confirmed, InPreparation, Shipped, Completed, Cancelled }

public class Order
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid RequestId { get; set; }
    public string? UserId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public OrderStatus Status { get; set; }
    public string Delivery { get; set; } = "";
    public int DeliveryCost { get; set; }
    public long TotalInGrosze { get; set; }
    public List<OrderItem> Items { get; set; } = [];
}

public class OrderItem
{
    public int Id { get; set; }
    public Guid OrderId { get; set; }
    public string VariantId { get; set; } = "";
    public string ProductName { get; set; } = "";
    public string VariantName { get; set; } = "";
    public int Quantity { get; set; }
    public long UnitPriceInGrosze { get; set; }
}
