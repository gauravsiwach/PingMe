using PingMe.Api.Models;
using PingMe.Api.Repositories;

namespace PingMe.Api.Services
{
    public class ConnectionService : IConnectionService
    {
        private readonly IConnectionRepository _connectionRepository;
        private readonly IUserRepository _userRepository;

        public ConnectionService(IConnectionRepository connectionRepository, IUserRepository userRepository)
        {
            _connectionRepository = connectionRepository;
            _userRepository = userRepository;
        }

        public async Task AddConnectionAsync(string userId, string connectionId, string? userAgent)
        {
            var connection = new UserConnection
            {
                UserId = userId,
                ConnectionId = connectionId,
                UserAgent = userAgent
            };

            await _connectionRepository.CreateAsync(connection);
        }

        public async Task RemoveConnectionAsync(string connectionId)
        {
            await _connectionRepository.DeleteAsync(connectionId);
        }

        public async Task<bool> HasActiveConnectionsAsync(string userId)
        {
            return await _connectionRepository.HasActiveConnectionsAsync(userId);
        }

        public async Task<List<string>> GetUserConnectionsAsync(string userId)
        {
            var connections = await _connectionRepository.GetUserConnectionsAsync(userId);
            return connections.Select(c => c.ConnectionId).ToList();
        }

        public async Task CleanupOldConnectionsAsync()
        {
            var cutoffTime = DateTime.UtcNow.AddHours(-24); // Remove connections older than 24 hours
            var oldConnections = await _connectionRepository.GetOldConnectionsAsync(cutoffTime);
            
            if (oldConnections.Any())
            {
                await _connectionRepository.DeleteRangeAsync(oldConnections);
            }
        }
    }
}