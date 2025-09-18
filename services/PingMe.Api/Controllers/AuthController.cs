using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Text.Json;
using PingMe.Api.Models;
using PingMe.Api.DTOs;
using PingMe.Api.Services;
using PingMe.Api.Hubs;

namespace PingMe.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IUserService _userService;
        private readonly IConfiguration _configuration;
        private readonly HttpClient _httpClient;
        private readonly IHubContext<ChatHub> _hubContext;

        public AuthController(IUserService userService, IConfiguration configuration, HttpClient httpClient, IHubContext<ChatHub> hubContext)
        {
            _userService = userService;
            _configuration = configuration;
            _httpClient = httpClient;
            _hubContext = hubContext;
        }

        [HttpPost("google")]
        public async Task<ActionResult<AuthResponseDto>> GoogleAuth([FromBody] GoogleAuthRequest request)
        {
            try
            {
                // Verify Google token
                var googleUser = await VerifyGoogleTokenAsync(request.IdToken);
                if (googleUser == null)
                {
                    return BadRequest("Invalid Google token");
                }

                // Get or create user
                var existingUser = await _userService.GetUserByEmailAsync(googleUser.Email);
                User user;
                
                if (existingUser == null)
                {
                    user = new User
                    {
                        Email = googleUser.Email,
                        Name = googleUser.Name,
                        Avatar = googleUser.Picture,
                        Provider = "google",
                        ProviderId = googleUser.Email,
                        IsOnline = true,
                        LastSeen = DateTime.UtcNow,
                        CreatedAt = DateTime.UtcNow
                    };
                    user = await _userService.CreateUserAsync(user);
                    
                    // Notify all connected users about new user
                    await _hubContext.Clients.All.SendAsync("NewUserJoined", new
                    {
                        Id = user.Id,
                        Name = user.Name,
                        Email = user.Email,
                        Avatar = user.Avatar,
                        IsOnline = true
                    });
                }
                else
                {
                    existingUser.Name = googleUser.Name;
                    existingUser.Avatar = googleUser.Picture;
                    existingUser.IsOnline = true;
                    existingUser.LastSeen = DateTime.UtcNow;
                    user = await _userService.UpdateUserAsync(existingUser);
                }

                // Generate JWT token
                var token = GenerateJwtToken(user);

                var userDto = new UserDto
                {
                    Id = user.Id,
                    Name = user.Name,
                    Email = user.Email,
                    Avatar = user.Avatar,
                    Provider = user.Provider,
                    CreatedAt = user.CreatedAt,
                    LastSeen = user.LastSeen,
                    IsOnline = user.IsOnline,
                    DisplayName = user.Name,
                    AvatarUrl = user.Avatar,
                    LastActiveAt = user.LastSeen
                };

                return Ok(new AuthResponseDto
                {
                    Token = token,
                    User = userDto
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Authentication failed: {ex.Message}");
            }
        }

        [HttpPost("guest")]
        public async Task<ActionResult<AuthResponseDto>> GuestAuth([FromBody] GuestAuthRequest request)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(request.DisplayName))
                {
                    return BadRequest("Display name is required for guest users");
                }

                // Create guest user
                var user = new User
                {
                    Email = $"guest_{Guid.NewGuid():N}@guest.com",
                    Name = request.DisplayName,
                    Avatar = null,
                    Provider = "guest",
                    IsOnline = true,
                    LastSeen = DateTime.UtcNow,
                    CreatedAt = DateTime.UtcNow
                };

                user = await _userService.CreateUserAsync(user);

                // Notify all connected users about new guest user
                await _hubContext.Clients.All.SendAsync("NewUserJoined", new
                {
                    Id = user.Id,
                    Name = user.Name,
                    Email = user.Email,
                    Avatar = user.Avatar,
                    IsOnline = true
                });

                // Generate JWT token
                var token = GenerateJwtToken(user);

                var userDto = new UserDto
                {
                    Id = user.Id,
                    Name = user.Name,
                    Email = user.Email,
                    Avatar = user.Avatar,
                    Provider = user.Provider,
                    CreatedAt = user.CreatedAt,
                    LastSeen = user.LastSeen,
                    IsOnline = user.IsOnline,
                    DisplayName = user.Name,
                    AvatarUrl = user.Avatar,
                    LastActiveAt = user.LastSeen
                };

                return Ok(new AuthResponseDto
                {
                    Token = token,
                    User = userDto
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Guest authentication failed: {ex.Message}");
            }
        }

        [HttpPost("refresh")]
        [Authorize]
        public async Task<ActionResult<AuthResponseDto>> RefreshToken()
        {
            try
            {
                var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userId))
                {
                    return Unauthorized();
                }

                var userDto = await _userService.GetUserByIdAsync(userId);
                if (userDto == null)
                {
                    return Unauthorized();
                }

                // Update last active 
                await _userService.SetUserOnlineAsync(userId, true);

                // Generate new JWT token - need to get User model for token generation
                var userModel = await _userService.GetUserByEmailAsync(userDto.Email);
                if (userModel == null) return Unauthorized();
                
                var token = GenerateJwtToken(userModel);

                return Ok(new AuthResponseDto
                {
                    Token = token,
                    User = userDto
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Token refresh failed: {ex.Message}");
            }
        }

        [HttpPost("logout")]
        [Authorize]
        public async Task<ActionResult> Logout()
        {
            try
            {
                var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!string.IsNullOrEmpty(userId))
                {
                    await _userService.SetUserOnlineAsync(userId, false);
                }

                return Ok(new { message = "Logged out successfully" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Logout failed: {ex.Message}");
            }
        }

        private async Task<GoogleUserInfo?> VerifyGoogleTokenAsync(string idToken)
        {
            try
            {
                var response = await _httpClient.GetAsync($"https://oauth2.googleapis.com/tokeninfo?id_token={idToken}");
                if (!response.IsSuccessStatusCode)
                {
                    return null;
                }

                var content = await response.Content.ReadAsStringAsync();
                var tokenInfo = JsonSerializer.Deserialize<GoogleTokenInfo>(content, new JsonSerializerOptions
                {
                    PropertyNamingPolicy = JsonNamingPolicy.CamelCase
                });

                // Verify the token is for our app
                var clientId = _configuration["GoogleAuth:ClientId"];
                if (tokenInfo?.Aud != clientId)
                {
                    return null;
                }

                return new GoogleUserInfo
                {
                    Email = tokenInfo.Email ?? "",
                    Name = tokenInfo.Name ?? "",
                    Picture = tokenInfo.Picture
                };
            }
            catch
            {
                return null;
            }
        }

        private string GenerateJwtToken(User user)
        {
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:SecretKey"] ?? "DefaultSecretKey123456789012345678901234567890"));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Name, user.Name),
                new Claim("jti", Guid.NewGuid().ToString())
            };

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddDays(30),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }

    public class GoogleAuthRequest
    {
        public string IdToken { get; set; } = string.Empty;
    }

    public class GuestAuthRequest
    {
        public string DisplayName { get; set; } = string.Empty;
    }

    public class GoogleTokenInfo
    {
        public string? Aud { get; set; }
        public string? Email { get; set; }
        public string? Name { get; set; }
        public string? Picture { get; set; }
    }

    public class GoogleUserInfo
    {
        public string Email { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string? Picture { get; set; }
    }

    public class AuthResponseDto
    {
        public string Token { get; set; } = string.Empty;
        public UserDto User { get; set; } = new UserDto();
    }
}