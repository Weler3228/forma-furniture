using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

public class StoreDb(DbContextOptions<StoreDb> options) : IdentityDbContext<ApplicationUser>(options)
{
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<ProductVariant> Variants => Set<ProductVariant>();
    public DbSet<Order> Orders => Set<Order>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        builder.ApplyConfigurationsFromAssembly(typeof(StoreDb).Assembly);
        builder.Entity<Category>().HasIndex(c => c.Slug).IsUnique();
        builder.Entity<Order>().HasIndex(o => o.RequestId).IsUnique();
        builder.Entity<Order>().HasOne<ApplicationUser>().WithMany().HasForeignKey(o => o.UserId);
        builder.Entity<Order>().Property(o => o.Status).HasConversion<string>();
        builder.Entity<OrderItem>().HasOne<ProductVariant>().WithMany()
            .HasForeignKey(i => i.VariantId).OnDelete(DeleteBehavior.Restrict);
        builder.Entity<OrderItem>().ToTable(t => t.HasCheckConstraint("positive_line", "\"Quantity\" > 0 AND \"UnitPriceInGrosze\" > 0"));
    }
}
