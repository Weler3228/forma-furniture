using System.ComponentModel.DataAnnotations;

public record Credentials([Required,EmailAddress,MaxLength(200)]string Email,
    [Required,MaxLength(128)]string Password);
public record LineRequest(string ProductId, string VariantId, int Quantity);
public record NewOrder(Guid RequestId, string Delivery, LineRequest[] Items);
public record OrderLineDto(string VariantId, string Name, string Finish, int Quantity, long UnitPriceInGrosze);
public record OrderDto(Guid Id, DateTime CreatedAt, string Status, string Delivery, int DeliveryCost,
    long TotalInGrosze, IEnumerable<OrderLineDto> Items)
{
    public static OrderDto From(Order order) => new(order.Id, order.CreatedAt, order.Status.ToString(),
        order.Delivery, order.DeliveryCost, order.TotalInGrosze,
        order.Items.Select(i => new OrderLineDto(i.VariantId, i.ProductName, i.VariantName, i.Quantity, i.UnitPriceInGrosze)));
}
public record ProductInput(
    [Required,RegularExpression("^[a-z0-9-]{1,60}$")]string Slug,
    [Required,MaxLength(100)]string Name, [Required,MaxLength(2000)]string Description,
    string CategoryId, [Range(1,100000000)]int PriceInGrosze,
    [Range(1,9999)]int WidthCm,[Range(1,9999)]int DepthCm,[Range(1,9999)]int HeightCm,
    [Required,RegularExpression("^/images/[a-zA-Z0-9_-]+[.](jpg|png|webp)$")]string ImageUrl,
    [Required,MaxLength(200)]string Alt, bool IsActive, VariantInput[] Variants);
public record VariantInput(string? Id,[Required,MaxLength(100)]string Name,
    [Required,MaxLength(200)]string Material,[Required,MaxLength(100)]string Color,
    [Range(0,1000000)]int StockQuantity,[Range(0,10000000)]int AdditionalPriceInGrosze,bool IsActive);
public record StockInput(string VariantId,[Range(0,1000000)]int StockQuantity);
public record StatusInput(string Status);
