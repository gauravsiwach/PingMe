namespace PingMe.Api.Services
{
    public interface IConnectionService
    {
        Task AddConnectionAsync(string userId, string connectionId, string? userAgent);
        Task RemoveConnectionAsync(string connectionId);
        Task<bool> HasActiveConnectionsAsync(string userId);
        Task<List<string>> GetUserConnectionsAsync(string userId);
        Task CleanupOldConnectionsAsync();
    }
}