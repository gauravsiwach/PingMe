using PingMe.Api.Models;

namespace PingMe.Api.Repositories
{
    public interface IUserRepository
    {
        Task<User?> GetByIdAsync(string id);
        Task<User?> GetByEmailAsync(string email);
        Task<User?> GetByProviderIdAsync(string provider, string providerId);
        Task<List<User>> GetUsersAsync(int skip, int take, string? excludeUserId = null);
        Task<User> CreateAsync(User user);
        Task<User?> UpdateAsync(User user);
        Task<bool> DeleteAsync(string id);
        Task<List<User>> SearchAsync(string searchTerm, int skip, int take);
        Task SaveChangesAsync();
    }
}