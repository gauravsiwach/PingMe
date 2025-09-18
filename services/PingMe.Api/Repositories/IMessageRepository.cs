using PingMe.Api.Models;

namespace PingMe.Api.Repositories
{
    public interface IMessageRepository
    {
        Task<Message?> GetByIdAsync(string id);
        Task<List<Message>> GetConversationMessagesAsync(string conversationId, int skip, int take);
        Task<Message> CreateAsync(Message message);
        Task<Message?> UpdateAsync(Message message);
        Task<bool> DeleteAsync(string id);
        Task<MessageReaction?> GetReactionAsync(string messageId, string userId, string emoji);
        Task<MessageReaction> AddReactionAsync(MessageReaction reaction);
        Task<bool> RemoveReactionAsync(string messageId, string userId, string emoji);
        Task SaveChangesAsync();
    }
}