using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[ApiController, Route("api/auth")]
public class AuthController(UserManager<ApplicationUser> users, SignInManager<ApplicationUser> signIn) : ControllerBase
{
    [HttpPost("register")]
    public async Task<IActionResult> Register(Credentials input)
    {
        var user = new ApplicationUser { UserName = input.Email, Email = input.Email };
        var result = await users.CreateAsync(user, input.Password);
        if (result.Errors.Any(e => e.Code.StartsWith("Password")))
            return BadRequest(new ApiError("Hasło musi mieć co najmniej 12 znaków, małą i wielką literę, cyfrę i znak specjalny."));
        if (result.Errors.Any(e => !e.Code.StartsWith("Duplicate")))
            return BadRequest(new ApiError("Sprawdź format adresu e-mail."));
        return Ok(new { message = "Jeśli dane są poprawne, możesz się zalogować." });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(Credentials input)
    {
        var result = await signIn.PasswordSignInAsync(input.Email, input.Password, false, true);
        if (!result.Succeeded) return Unauthorized(new ApiError("Nie udało się zalogować. Sprawdź dane lub spróbuj później."));
        return Ok(new { message = "Zalogowano." });
    }

    [Authorize, HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        await signIn.SignOutAsync();
        return NoContent();
    }

    [HttpGet("me")]
    public IActionResult Me() => Ok(new {
        email = User.Identity?.Name,
        isAdmin = User.IsInRole("Admin")
    });
}
