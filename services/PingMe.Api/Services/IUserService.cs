using PingMe.Api.DTOs;
using PingMe.Api.Models;

namespace PingMe.Api.Services
{
    public interface IUserService
    {
        Task<UserDto?> GetUserByIdAsync(string userId);
        Task<User?> GetUserByEmailAsync(string email);
        Task<List<UserDto>> GetUsersAsync(int page = 1, int pageSize = 50, string? excludeUserId = null);
        Task<User> CreateUserAsync(User user);
        Task<User> UpdateUserAsync(User user);
        Task<bool> DeleteUserAsync(string userId);
        Task<List<UserDto>> SearchUsersAsync(string searchTerm, int page = 1, int pageSize = 20);
        Task<List<UserDto>> GetOnlineUsersAsync();
        Task SetUserOnlineAsync(string userId, bool isOnline);
        Task UpdateLastSeenAsync(string userId);
        Task<UserDto?> AuthenticateGoogleUserAsync(string googleToken);
    }
}