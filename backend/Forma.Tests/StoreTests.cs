using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

public class TestShop : WebApplicationFactory<Program>
{
    public TestShop()
    {
        var db = new NpgsqlConnectionStringBuilder(Environment.GetEnvironmentVariable("FORMA_TEST_DB"));
        if (db.Host is not ("127.0.0.1" or "localhost") || db.Database != "forma_test")
            throw new InvalidOperationException("Set FORMA_TEST_DB for local database forma_test.");
        db.Database += "_" + Guid.NewGuid().ToString("N");
        Environment.SetEnvironmentVariable("ConnectionStrings__Forma", db.ConnectionString);
        Environment.SetEnvironmentVariable("FrontendOrigin", "http://localhost:5173");
        using var scope = Services.CreateScope();
        var store = scope.ServiceProvider.GetRequiredService<StoreDb>();
        if (store.Database.GetDbConnection().Database != db.Database) throw new InvalidOperationException();
        store.Database.Migrate();
        Setup.Run(scope.ServiceProvider, false, new Microsoft.Extensions.Configuration.ConfigurationManager()).GetAwaiter().GetResult();
    }
}

public class StoreTests(TestShop shop) : IClassFixture<TestShop>
{
    readonly HttpClient client = shop.CreateClient();

    async Task<HttpResponseMessage> Send(string path, object payload, string method = "POST")
    {
        var token = await client.GetFromJsonAsync<JsonElement>("/api/csrf");
        var message = new HttpRequestMessage(new HttpMethod(method), "/api/" + path) { Content = JsonContent.Create(payload) };
        message.Headers.Add("X-CSRF", token.GetProperty("token").GetString());
        return await client.SendAsync(message);
    }

    async Task Login(bool admin = false)
    {
        var account = new { email = Guid.NewGuid() + "@example.org", password = Guid.NewGuid() + "aA1!" };
        (await Send("auth/register",account)).EnsureSuccessStatusCode();
        if (admin)
        {
            using var scope = shop.Services.CreateScope();
            var users = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
            var user = await users.FindByEmailAsync(account.email);
            Assert.True((await users.AddToRoleAsync(user!, "Admin")).Succeeded);
        }
        (await Send("auth/login",account)).EnsureSuccessStatusCode();
        Assert.Equal(admin,(await client.GetFromJsonAsync<JsonElement>("/api/auth/me")).GetProperty("isAdmin").GetBoolean());
    }

    [Fact]
    public async Task Catalog()
    {
        var list = await client.GetFromJsonAsync<JsonElement>("/api/products");
        Assert.Equal(24,list.GetProperty("totalItems").GetInt32());
        Assert.Equal(12,list.GetProperty("items").GetArrayLength());
        var shelves = await client.GetFromJsonAsync<JsonElement>("/api/products?search=REGA%C5%81");
        Assert.Equal(3, shelves.GetProperty("totalItems").GetInt32());
        Assert.Equal(HttpStatusCode.NotFound,(await client.GetAsync("/api/products/xyz")).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest,(await client.GetAsync("/api/products?page=0")).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest,(await client.GetAsync("/api/products?pageSize=150")).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest,(await client.GetAsync("/api/products?sort=bad")).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest,(await client.GetAsync("/api/products?maxWidth=0")).StatusCode);
        (await client.GetAsync("/api/categories/biurka")).EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.NotFound,(await client.GetAsync("/api/categories/foo")).StatusCode);
        foreach (var width in new[] {99,100})
        {
            var result = await client.GetFromJsonAsync<JsonElement>("/api/products?search=LiN&maxWidth="+width);
            Assert.Equal(width-99,result.GetProperty("totalItems").GetInt32());
        }
    }

    [Fact]
    public async Task Authentication()
    {
        Assert.Equal(HttpStatusCode.BadRequest,(await client.PostAsJsonAsync("/api/auth/login",new {})).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized,(await Send("auth/login",new {email="test@example.org",password="wrong"})).StatusCode);
        await Login();
        Assert.Equal(HttpStatusCode.Forbidden,(await client.GetAsync("/api/admin/products")).StatusCode);
        (await Send("auth/logout",new {})).EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.Unauthorized,(await client.GetAsync("/api/orders/my")).StatusCode);
    }

    static object Order(string id, int quantity) => new {
        requestId = Guid.NewGuid(), delivery = "pickup", totalInGrosze = 1,
        items = new[] { new {productId=id, variantId=id+"-1", quantity, price=1} }
    };

    [Fact]
    public async Task SnapshotAndRetry()
    {
        await Login();
        var body = Order("lin",2);
        var first = await Send("orders",body);
        first.EnsureSuccessStatusCode();
        var receipt = await first.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(199800,receipt.GetProperty("totalInGrosze").GetInt32());
        var id = receipt.GetProperty("id").GetGuid();
        Assert.Equal(id,(await (await Send("orders",body)).Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid());
        Assert.Single((await client.GetFromJsonAsync<JsonElement>("/api/orders/my")).EnumerateArray());
        (await client.GetAsync("/api/orders/"+id)).EnsureSuccessStatusCode();
        await Login(true);
        Assert.Equal(HttpStatusCode.NotFound,(await client.GetAsync("/api/orders/"+id)).StatusCode);
        (await client.GetAsync("/api/admin/orders")).EnsureSuccessStatusCode();
        (await Send("admin/orders/"+id+"/status",new { status="Confirmed" },"PUT")).EnsureSuccessStatusCode();
    }

    [Fact]
    public async Task ProductLifecycle()
    {
        await Login(true);
        var input = new ProductInput("test", "Stół testowy", "Test", "stoly", 10000, 50, 50, 50,
            "/images/most.jpg", "Stół", false, [new VariantInput(null, "Naturalny", "Dąb", "Dąb", 2, 0, true)]);
        var created = await Send("admin/products", input);
        created.EnsureSuccessStatusCode();
        var body = await created.Content.ReadFromJsonAsync<JsonElement>();
        var path = "admin/products/" + body.GetProperty("id").GetString();
        var variantId = body.GetProperty("variants")[0].GetProperty("id").GetString();
        var updated = input with { Variants = [input.Variants[0] with { Id = variantId }], PriceInGrosze = 20000 };
        (await Send(path, updated, "PUT")).EnsureSuccessStatusCode();
        (await Send(path, new {}, "DELETE")).EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.NotFound,(await client.GetAsync("/api/products/test")).StatusCode);
    }

    [Fact]
    public async Task GuestRetry()
    {
        (await client.GetAsync("/api/csrf")).EnsureSuccessStatusCode();
        var body = new NewOrder(Guid.NewGuid(),"carry",[new("tola","tola-1",1)]);
        var requests = await Task.WhenAll(Send("orders",body), Send("orders",body));
        var receipts = await Task.WhenAll(requests.Select(r => r.EnsureSuccessStatusCode().Content.ReadFromJsonAsync<JsonElement>()));
        Assert.Equal(receipts[0].GetProperty("id").GetGuid(),receipts[1].GetProperty("id").GetGuid());
        Assert.Equal(39800,receipts[0].GetProperty("totalInGrosze").GetInt32());
        Assert.Equal(HttpStatusCode.Conflict,(await Send("orders",body with { Delivery="pickup" })).StatusCode);
        var product = await client.GetFromJsonAsync<JsonElement>("/api/products/tola");
        Assert.Equal(19,product.GetProperty("variants")[0].GetProperty("stockQuantity").GetInt32());
    }

    [Fact]
    public async Task Rollback()
    {
        var request = new NewOrder(Guid.NewGuid(),"pickup",[
            new("brzoza","brzoza-1",1), new("zora","zora-1",999)]);
        Assert.Equal(HttpStatusCode.Conflict,(await Send("orders",request)).StatusCode);
        var product = await client.GetFromJsonAsync<JsonElement>("/api/products/brzoza");
        Assert.Equal(20,product.GetProperty("variants")[0].GetProperty("stockQuantity").GetInt32());
        Assert.Equal(HttpStatusCode.BadRequest,(await Send("orders",request with { Items=[] })).StatusCode);
    }

    [Fact]
    public async Task LastItem()
    {
        await Login(true);
        (await client.GetAsync("/api/admin/products")).EnsureSuccessStatusCode();
        (await Send("admin/products/mio/stock",new { variantId="mio-1",stockQuantity=1 },"PUT")).EnsureSuccessStatusCode();
        Assert.Equal(HttpStatusCode.Conflict,(await Send("orders",Order("mio",2))).StatusCode);
        var results = await Task.WhenAll(Send("orders",Order("mio",1)),Send("orders",Order("mio",1)));
        Assert.Single(results, r=>r.IsSuccessStatusCode);
        Assert.Single(results, r=>r.StatusCode==HttpStatusCode.Conflict);
    }
}
