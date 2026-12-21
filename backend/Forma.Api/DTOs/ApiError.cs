public record ApiError(string Message, object Errors)
{
    public ApiError(string message) : this(message, new { }) { }

    public static Task Write(HttpContext ctx, int code, string? message = null)
    {
        ctx.Response.StatusCode = code;
        return ctx.Response.WriteAsJsonAsync(new ApiError(message ?? (code switch {
            401 => "Zaloguj się.",
            403 => "Brak uprawnień.",
            404 => "Nie znaleziono zasobu.",
            409 => "Dane uległy zmianie. Spróbuj ponownie.",
            >= 500 => "Usługa jest chwilowo niedostępna.",
            _ => "Nieprawidłowe żądanie."
        })));
    }
}
