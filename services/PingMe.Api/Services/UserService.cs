using PingMe.Api.DTOs;
using PingMe.Api.Models;
using PingMe.Api.Repositories;

namespace PingMe.Api.Services
{
    public class UserService : IUserService
    {
        private readonly IUserRepository _userRepository;

        public UserService(IUserRepository userRepository)
        {
            _userRepository = userRepository;
        }

        public async Task<UserDto?> GetUserByIdAsync(string userId)
        {
            var user = await _userRepository.GetByIdAsync(userId);
            return user == null ? null : MapToDto(user);
        }

        public async Task<User?> GetUserByEmailAsync(string email)
        {
            return await _userRepository.GetByEmailAsync(email);
        }

        public async Task<List<UserDto>> GetUsersAsync(int page = 1, int pageSize = 50, string? excludeUserId = null)
        {
            var skip = (page - 1) * pageSize;
            var users = await _userRepository.GetUsersAsync(skip, pageSize, excludeUserId);
            return users.Select(MapToDto).ToList();
        }

        public async Task<User> CreateUserAsync(User user)
        {
            return await _userRepository.CreateAsync(user);
        }

        public async Task<User> UpdateUserAsync(User user)
        {
            return await _userRepository.UpdateAsync(user);
        }

        public async Task<bool> DeleteUserAsync(string userId)
        {
            try
            {
                return await _userRepository.DeleteAsync(userId);
            }
            catch (InvalidOperationException)
            {
                // Re-throw repository errors with proper context
                throw;
            }
            catch (Exception ex)
            {
                throw new InvalidOperationException($"Failed to delete user {userId}: {ex.Message}", ex);
            }
        }

        public async Task<List<UserDto>> SearchUsersAsync(string searchTerm, int page = 1, int pageSize = 20)
        {
            var skip = (page - 1) * pageSize;
            var users = await _userRepository.SearchAsync(searchTerm, skip, pageSize);
            return users.Select(MapToDto).ToList();
        }

        public async Task<List<UserDto>> GetOnlineUsersAsync()
        {
            // Fallback implementation - get all users and filter online ones
            var users = await _userRepository.SearchAsync("", 0, 100); // Get first 100 users
            return users.Where(u => u.IsOnline).Select(MapToDto).ToList();
        }

        public async Task SetUserOnlineAsync(string userId, bool isOnline)
        {
            var user = await _userRepository.GetByIdAsync(userId);
            if (user != null)
            {
                user.IsOnline = isOnline;
                user.LastSeen = DateTime.UtcNow;
                await _userRepository.UpdateAsync(user);
            }
        }

        public async Task UpdateLastSeenAsync(string userId)
        {
            var user = await _userRepository.GetByIdAsync(userId);
            if (user != null)
            {
                user.LastSeen = DateTime.UtcNow;
                await _userRepository.UpdateAsync(user);
            }
        }

        public async Task<UserDto?> AuthenticateGoogleUserAsync(string googleToken)
        {
            // TODO: Implement Google token verification
            // This would decode the JWT token from Google and extract user info
            throw new NotImplementedException("Google authentication not implemented yet");
        }

        private static UserDto MapToDto(User user)
        {
            return new UserDto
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
        }
    }
}