using PingMe.Api.DTOs;

namespace PingMe.Api.Services
{
    public interface IChatService
    {
        Task<ConversationDto> CreateConversationAsync(string creatorId, CreateConversationDto createConversationDto);
        Task<List<ConversationListDto>> GetUserConversationsAsync(string userId);
        Task<ConversationDto?> GetConversationAsync(string conversationId, string userId);
        Task<MessageDto> SendMessageAsync(string senderId, SendMessageDto sendMessageDto);
        Task<List<MessageDto>> GetConversationMessagesAsync(string conversationId, string userId, int page = 1, int pageSize = 50);
        Task<MessageDto?> GetMessageAsync(string messageId);
        Task<MessageDto?> EditMessageAsync(string messageId, string userId, EditMessageDto editMessageDto);
        Task<bool> DeleteMessageAsync(string messageId, string userId);
        Task MarkMessageAsReadAsync(string userId, string conversationId, string messageId);
        Task<MessageReactionDto> AddReactionAsync(string userId, string messageId, string emoji);
        Task RemoveReactionAsync(string userId, string messageId, string emoji);
        Task<bool> AddParticipantAsync(string conversationId, string userId, string participantId);
        Task<bool> RemoveParticipantAsync(string conversationId, string userId, string participantId);
    }
}