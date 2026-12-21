using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

public static class Setup
{
    public static async Task Run(IServiceProvider services, bool createAdmin, IConfiguration config)
    {
        var db = services.GetRequiredService<StoreDb>();
        var roles = services.GetRequiredService<RoleManager<IdentityRole>>();
        if (!await roles.RoleExistsAsync("Admin"))
            Check(await roles.CreateAsync(new IdentityRole("Admin")));
        if (createAdmin)
        {
            var users = services.GetRequiredService<UserManager<ApplicationUser>>();
            var email = config["AdminEmail"] ?? throw new InvalidOperationException("Brak AdminEmail.");
            var user = new ApplicationUser { UserName = email, Email = email };
            using var transaction = await db.Database.BeginTransactionAsync();
            Check(await users.CreateAsync(user, config["AdminPassword"] ?? ""));
            Check(await users.AddToRoleAsync(user, "Admin"));
            await transaction.CommitAsync();
            return;
        }

        var path = Path.Combine(AppContext.BaseDirectory, "Data", "seed.json");
        var products = JsonSerializer.Deserialize<List<Product>>(await File.ReadAllTextAsync(path))!;
        foreach (var product in products)
        {
            if (await db.Products.FindAsync(product.Id) != null) continue;
            var id = product.CategoryId;
            product.Category = await db.Categories.FindAsync(id)
                ?? new Category { Id = id, Slug = id, Name = product.Category.Name };
            db.Products.Add(product);
        }
        await db.SaveChangesAsync();
    }

    static void Check(IdentityResult result)
    {
        if (!result.Succeeded) throw new InvalidOperationException("Sprawdź dane i wymagania hasła.");
    }
}
