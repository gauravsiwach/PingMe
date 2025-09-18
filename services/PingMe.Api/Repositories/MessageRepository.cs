using Microsoft.EntityFrameworkCore;
using PingMe.Api.Data;
using PingMe.Api.Models;

namespace PingMe.Api.Repositories
{
    public class MessageRepository : IMessageRepository
    {
        private readonly ChatDbContext _context;

        public MessageRepository(ChatDbContext context)
        {
            _context = context;
        }

        public async Task<Message?> GetByIdAsync(string id)
        {
            return await _context.Messages
                .Include(m => m.Sender)
                .Include(m => m.Reactions)
                    .ThenInclude(r => r.User)
                .FirstOrDefaultAsync(m => m.Id == id);
        }

        public async Task<List<Message>> GetConversationMessagesAsync(string conversationId, int skip, int take)
        {
            return await _context.Messages
                .Include(m => m.Sender)
                .Include(m => m.Reactions)
                    .ThenInclude(r => r.User)
                .Where(m => m.ConversationId == conversationId && !m.IsDeleted)
                .OrderByDescending(m => m.SentAt)
                .Skip(skip)
                .Take(take)
                .OrderBy(m => m.SentAt)
                .ToListAsync();
        }

        public async Task<Message> CreateAsync(Message message)
        {
            _context.Messages.Add(message);
            await _context.SaveChangesAsync();
            
            // Load related data
            await _context.Entry(message)
                .Reference(m => m.Sender)
                .LoadAsync();
            
            return message;
        }

        public async Task<Message?> UpdateAsync(Message message)
        {
            _context.Messages.Update(message);
            await _context.SaveChangesAsync();
            return message;
        }

        public async Task<bool> DeleteAsync(string id)
        {
            var message = await _context.Messages.FindAsync(id);
            if (message == null) return false;

            message.IsDeleted = true;
            message.Content = "[Message deleted]";
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<MessageReaction?> GetReactionAsync(string messageId, string userId, string emoji)
        {
            return await _context.MessageReactions
                .FirstOrDefaultAsync(r => r.MessageId == messageId && r.UserId == userId && r.Emoji == emoji);
        }

        public async Task<MessageReaction> AddReactionAsync(MessageReaction reaction)
        {
            _context.MessageReactions.Add(reaction);
            await _context.SaveChangesAsync();
            
            // Load related data
            await _context.Entry(reaction)
                .Reference(r => r.User)
                .LoadAsync();
            
            return reaction;
        }

        public async Task<bool> RemoveReactionAsync(string messageId, string userId, string emoji)
        {
            var reaction = await _context.MessageReactions
                .FirstOrDefaultAsync(r => r.MessageId == messageId && r.UserId == userId && r.Emoji == emoji);
            
            if (reaction == null) return false;

            _context.MessageReactions.Remove(reaction);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task SaveChangesAsync()
        {
            await _context.SaveChangesAsync();
        }
    }
}