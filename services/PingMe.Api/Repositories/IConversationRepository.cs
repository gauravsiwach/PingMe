using PingMe.Api.Models;

namespace PingMe.Api.Repositories
{
    public interface IConversationRepository
    {
        Task<Conversation?> GetByIdAsync(string id);
        Task<List<Conversation>> GetUserConversationsAsync(string userId);
        Task<Conversation> CreateAsync(Conversation conversation);
        Task<Conversation?> UpdateAsync(Conversation conversation);
        Task<bool> DeleteAsync(string id);
        Task<ConversationParticipant?> GetParticipantAsync(string conversationId, string userId);
        Task<ConversationParticipant> AddParticipantAsync(ConversationParticipant participant);
        Task<bool> RemoveParticipantAsync(string conversationId, string userId);
        Task SaveChangesAsync();
    }
}