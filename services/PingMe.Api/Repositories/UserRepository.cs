using Microsoft.EntityFrameworkCore;
using PingMe.Api.Data;
using PingMe.Api.Models;

namespace PingMe.Api.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly ChatDbContext _context;

        public UserRepository(ChatDbContext context)
        {
            _context = context;
        }

        public async Task<User?> GetByIdAsync(string id)
        {
            return await _context.Users.FindAsync(id);
        }

        public async Task<User?> GetByEmailAsync(string email)
        {
            return await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
        }

        public async Task<User?> GetByProviderIdAsync(string provider, string providerId)
        {
            return await _context.Users.FirstOrDefaultAsync(u => u.Provider == provider && u.ProviderId == providerId);
        }

        public async Task<List<User>> GetUsersAsync(int skip, int take, string? excludeUserId = null)
        {
            var query = _context.Users.AsQueryable();
            
            if (!string.IsNullOrEmpty(excludeUserId))
            {
                query = query.Where(u => u.Id != excludeUserId);
            }
            
            return await query
                .OrderBy(u => u.Name)
                .Skip(skip)
                .Take(take)
                .ToListAsync();
        }

        public async Task<User> CreateAsync(User user)
        {
            _context.Users.Add(user);
            await _context.SaveChangesAsync();
            return user;
        }

        public async Task<User?> UpdateAsync(User user)
        {
            _context.Users.Update(user);
            await _context.SaveChangesAsync();
            return user;
        }

        public async Task<bool> DeleteAsync(string id)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var user = await _context.Users
                    .Include(u => u.SentMessages)
                    .Include(u => u.ConversationParticipants)
                    .Include(u => u.Connections)
                    .FirstOrDefaultAsync(u => u.Id == id);
                
                if (user == null) return false;

                // 1. Delete user connections (SignalR)
                if (user.Connections?.Any() == true)
                {
                    _context.UserConnections.RemoveRange(user.Connections);
                }

                // 2. Remove user from conversations
                if (user.ConversationParticipants?.Any() == true)
                {
                    _context.ConversationParticipants.RemoveRange(user.ConversationParticipants);
                }

                // 3. Handle messages - Option A: Soft delete (replace content)
                var userMessages = await _context.Messages
                    .Where(m => m.SenderId == id)
                    .ToListAsync();
                
                foreach (var message in userMessages)
                {
                    message.Content = "[Message from deleted user]";
                    message.IsDeleted = true;
                    // Keep the message but anonymize it
                }

                // 4. Delete message reactions by this user
                var userReactions = await _context.MessageReactions
                    .Where(r => r.UserId == id)
                    .ToListAsync();
                _context.MessageReactions.RemoveRange(userReactions);

                // 5. Finally delete the user
                _context.Users.Remove(user);
                
                await _context.SaveChangesAsync();
                await transaction.CommitAsync();
                return true;
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                throw new InvalidOperationException($"Failed to delete user: {ex.Message}", ex);
            }
        }

        public async Task<List<User>> SearchAsync(string searchTerm, int skip, int take)
        {
            return await _context.Users
                .Where(u => u.Name.Contains(searchTerm) || u.Email.Contains(searchTerm))
                .Skip(skip)
                .Take(take)
                .ToListAsync();
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}