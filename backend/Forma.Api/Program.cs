using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Npgsql;

var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;
var origin = config["FrontendOrigin"];
if (!Uri.TryCreate(origin, UriKind.Absolute, out var url) || url.GetLeftPart(UriPartial.Authority) != origin
    || url.Scheme != "https" && !(url.IsLoopback && url.Scheme == "http"))
    throw new InvalidOperationException("Ustaw FrontendOrigin bez końcowego ukośnika.");
var connection = new NpgsqlConnectionStringBuilder(config.GetConnectionString("Forma"));
if (string.IsNullOrWhiteSpace(connection.Host) || string.IsNullOrWhiteSpace(connection.Database))
    throw new InvalidOperationException("Brak konfiguracji bazy FORMA.");
var services = builder.Services;
services.AddScoped<OrderService>();
services.AddDbContext<StoreDb>(options => options.UseNpgsql(connection.ConnectionString));
services.AddCors(options => options.AddDefaultPolicy(policy =>
    policy.WithOrigins(origin).AllowCredentials().AllowAnyMethod().AllowAnyHeader()));
services.AddControllers().ConfigureApiBehaviorOptions(options =>
    options.InvalidModelStateResponseFactory = context => new BadRequestObjectResult(
        new ApiError("Sprawdź dane.", context.ModelState.Where(p => p.Value?.Errors.Count > 0)
            .ToDictionary(p => p.Key, _ => new[] { "Nieprawidłowa wartość." }))));
services.AddEndpointsApiExplorer();
services.AddSwaggerGen();
services.AddIdentity<ApplicationUser, IdentityRole>(options => {
    options.User.RequireUniqueEmail = true;
    options.Password.RequiredLength = 12;
    options.Lockout.MaxFailedAccessAttempts = 6;
}).AddEntityFrameworkStores<StoreDb>();
var secure = builder.Environment.IsDevelopment() ? CookieSecurePolicy.SameAsRequest : CookieSecurePolicy.Always;
services.ConfigureApplicationCookie(options => {
    options.Cookie.Name = "forma.session";
    options.Cookie.SecurePolicy = secure;
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.Events.OnRedirectToLogin = ctx => { ctx.Response.StatusCode = 401; return Task.CompletedTask; };
    options.Events.OnRedirectToAccessDenied = ctx => { ctx.Response.StatusCode = 403; return Task.CompletedTask; };
});
services.AddAntiforgery(options => {
    options.HeaderName = "X-CSRF";
    options.Cookie.Name = "forma.csrf";
    options.Cookie.SecurePolicy = secure;
});
var app = builder.Build();
if (args.Contains("--seed") || args.Contains("--create-admin"))
{
    using var scope = app.Services.CreateScope();
    await Setup.Run(scope.ServiceProvider, args.Contains("--create-admin"), config);
    return;
}
app.UseExceptionHandler(error => error.Run(ctx => ApiError.Write(ctx,500)));
app.UseStatusCodePages(ctx => ApiError.Write(ctx.HttpContext, ctx.HttpContext.Response.StatusCode));
if (app.Environment.IsDevelopment()) {
    app.UseSwagger();
    app.UseSwaggerUI();
}
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.Use(async (ctx, next) => {
    if (ctx.Request.Method is "POST" or "PUT" or "DELETE" or "PATCH") {
        var csrf = ctx.RequestServices.GetRequiredService<IAntiforgery>();
        if (!await csrf.IsRequestValidAsync(ctx)) {
            await ApiError.Write(ctx, 400, "Odśwież stronę i spróbuj ponownie.");
            return;
        }
    }
    await next();
});
app.MapGet("/api/health", async (StoreDb db) =>
    await db.Database.CanConnectAsync() ? Results.Ok(new { status = "ok" }) : Results.StatusCode(503));
app.MapGet("/api/csrf", (HttpContext ctx, IAntiforgery csrf) =>
    new { token = csrf.GetAndStoreTokens(ctx).RequestToken });
app.MapControllers();
app.MapGet("/api/delivery", () => OrderService.Options);
app.Run();

public partial class Program { }
