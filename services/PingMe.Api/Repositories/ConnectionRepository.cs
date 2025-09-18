using Microsoft.EntityFrameworkCore;
using PingMe.Api.Data;
using PingMe.Api.Models;

namespace PingMe.Api.Repositories
{
    public class ConnectionRepository : IConnectionRepository
    {
        private readonly ChatDbContext _context;

        public ConnectionRepository(ChatDbContext context)
        {
            _context = context;
        }

        public async Task<UserConnection> CreateAsync(UserConnection connection)
        {
            _context.UserConnections.Add(connection);
            await _context.SaveChangesAsync();
            return connection;
        }

        public async Task<bool> DeleteAsync(string connectionId)
        {
            var connection = await _context.UserConnections
                .FirstOrDefaultAsync(c => c.ConnectionId == connectionId);
            
            if (connection == null) return false;

            _context.UserConnections.Remove(connection);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<List<UserConnection>> GetUserConnectionsAsync(string userId)
        {
            return await _context.UserConnections
                .Where(c => c.UserId == userId)
                .ToListAsync();
        }

        public async Task<bool> HasActiveConnectionsAsync(string userId)
        {
            return await _context.UserConnections
                .AnyAsync(c => c.UserId == userId);
        }

        public async Task<List<UserConnection>> GetOldConnectionsAsync(DateTime cutoffTime)
        {
            return await _context.UserConnections
                .Where(c => c.LastActiveAt < cutoffTime)
                .ToListAsync();
        }

        public async Task DeleteRangeAsync(List<UserConnection> connections)
        {
            _context.UserConnections.RemoveRange(connections);
            await _context.SaveChangesAsync();
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}