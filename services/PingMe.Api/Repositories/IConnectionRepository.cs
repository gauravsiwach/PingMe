using PingMe.Api.Models;

namespace PingMe.Api.Repositories
{
    public interface IConnectionRepository
    {
        Task<UserConnection> CreateAsync(UserConnection connection);
        Task<bool> DeleteAsync(string connectionId);
        Task<List<UserConnection>> GetUserConnectionsAsync(string userId);
        Task<bool> HasActiveConnectionsAsync(string userId);
        Task<List<UserConnection>> GetOldConnectionsAsync(DateTime cutoffTime);
        Task DeleteRangeAsync(List<UserConnection> connections);
        Task SaveChangesAsync();
    }
}