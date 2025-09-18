using PingMe.Api.DTOs;
using PingMe.Api.Models;
using PingMe.Api.Repositories;

namespace PingMe.Api.Services
{
    public class ChatService : IChatService
    {
        private readonly IConversationRepository _conversationRepository;
        private readonly IMessageRepository _messageRepository;
        private readonly IUserRepository _userRepository;

        public ChatService(
            IConversationRepository conversationRepository,
            IMessageRepository messageRepository,
            IUserRepository userRepository)
        {
            _conversationRepository = conversationRepository;
            _messageRepository = messageRepository;
            _userRepository = userRepository;
        }

        public async Task<ConversationDto> CreateConversationAsync(string creatorId, CreateConversationDto createConversationDto)
        {
            var conversation = new Conversation
            {
                Name = createConversationDto.Name,
                IsGroup = createConversationDto.IsGroup
            };

            await _conversationRepository.CreateAsync(conversation);

            // Add creator as participant
            await _conversationRepository.AddParticipantAsync(new ConversationParticipant
            {
                ConversationId = conversation.Id,
                UserId = creatorId,
                IsAdmin = true
            });

            // Add other participants
            foreach (var participantId in createConversationDto.ParticipantIds)
            {
                if (participantId != creatorId)
                {
                    await _conversationRepository.AddParticipantAsync(new ConversationParticipant
                    {
                        ConversationId = conversation.Id,
                        UserId = participantId
                    });
                }
            }

            return await GetConversationAsync(conversation.Id, creatorId) ?? new ConversationDto();
        }

        public async Task<List<ConversationListDto>> GetUserConversationsAsync(string userId)
        {
            var conversations = await _conversationRepository.GetUserConversationsAsync(userId);
            var result = new List<ConversationListDto>();

            foreach (var conversation in conversations)
            {
                var dto = new ConversationListDto
                {
                    Id = conversation.Id,
                    Name = conversation.Name ?? "Direct Message",
                    IsGroup = conversation.IsGroup,
                    Avatar = conversation.Avatar,
                    UpdatedAt = conversation.UpdatedAt,
                    Participants = conversation.Participants.Select(p => new UserDto
                    {
                        Id = p.User.Id,
                        Name = p.User.Name,
                        Email = p.User.Email,
                        Avatar = p.User.Avatar,
                        IsOnline = p.User.IsOnline
                    }).ToList()
                };

                var lastMessage = conversation.Messages.FirstOrDefault();
                if (lastMessage != null)
                {
                    dto.LastMessage = lastMessage.Content;
                    dto.LastMessageSender = lastMessage.Sender.Name;
                    dto.LastMessageTime = lastMessage.SentAt;
                }

                result.Add(dto);
            }

            return result;
        }

        public async Task<ConversationDto?> GetConversationAsync(string conversationId, string userId)
        {
            var conversation = await _conversationRepository.GetByIdAsync(conversationId);
            if (conversation == null) return null;

            // Check if user is participant
            var isParticipant = conversation.Participants.Any(p => p.UserId == userId);
            if (!isParticipant) return null;

            return new ConversationDto
            {
                Id = conversation.Id,
                Name = conversation.Name,
                IsGroup = conversation.IsGroup,
                Avatar = conversation.Avatar,
                CreatedAt = conversation.CreatedAt,
                UpdatedAt = conversation.UpdatedAt,
                Participants = conversation.Participants.Select(p => new UserDto
                {
                    Id = p.User.Id,
                    Name = p.User.Name,
                    Email = p.User.Email,
                    Avatar = p.User.Avatar,
                    IsOnline = p.User.IsOnline
                }).ToList()
            };
        }

        public async Task<MessageDto> SendMessageAsync(string senderId, SendMessageDto sendMessageDto)
        {
            var message = new Message
            {
                ConversationId = sendMessageDto.ConversationId,
                SenderId = senderId,
                Content = sendMessageDto.Content,
                Type = sendMessageDto.Type,
                AttachmentUrl = sendMessageDto.AttachmentUrl,
                AttachmentName = sendMessageDto.AttachmentName,
                AttachmentSize = sendMessageDto.AttachmentSize
            };

            await _messageRepository.CreateAsync(message);

            // Update conversation timestamp
            var conversation = await _conversationRepository.GetByIdAsync(sendMessageDto.ConversationId);
            if (conversation != null)
            {
                conversation.UpdatedAt = DateTime.UtcNow;
                await _conversationRepository.UpdateAsync(conversation);
            }

            return MapMessageToDto(message);
        }

        public async Task<List<MessageDto>> GetConversationMessagesAsync(string conversationId, string userId, int page = 1, int pageSize = 50)
        {
            var skip = (page - 1) * pageSize;
            var messages = await _messageRepository.GetConversationMessagesAsync(conversationId, skip, pageSize);
            return messages.Select(MapMessageToDto).ToList();
        }

        public async Task<MessageDto?> GetMessageAsync(string messageId)
        {
            var message = await _messageRepository.GetByIdAsync(messageId);
            return message == null ? null : MapMessageToDto(message);
        }

        // Simplified implementations for remaining methods
        public Task<MessageDto?> EditMessageAsync(string messageId, string userId, EditMessageDto editMessageDto) => throw new NotImplementedException();
        public Task<bool> DeleteMessageAsync(string messageId, string userId) => throw new NotImplementedException();
        public Task MarkMessageAsReadAsync(string userId, string conversationId, string messageId) => throw new NotImplementedException();
        public Task<MessageReactionDto> AddReactionAsync(string userId, string messageId, string emoji) => throw new NotImplementedException();
        public Task RemoveReactionAsync(string userId, string messageId, string emoji) => throw new NotImplementedException();
        public Task<bool> AddParticipantAsync(string conversationId, string userId, string participantId) => throw new NotImplementedException();
        public Task<bool> RemoveParticipantAsync(string conversationId, string userId, string participantId) => throw new NotImplementedException();

        private static MessageDto MapMessageToDto(Message message)
        {
            return new MessageDto
            {
                Id = message.Id,
                ConversationId = message.ConversationId,
                SenderId = message.SenderId,
                SenderName = message.Sender?.Name ?? "Unknown",
                SenderAvatar = message.Sender?.Avatar,
                Content = message.Content,
                Type = message.Type,
                AttachmentUrl = message.AttachmentUrl,
                AttachmentName = message.AttachmentName,
                AttachmentSize = message.AttachmentSize,
                SentAt = message.SentAt,
                EditedAt = message.EditedAt,
                IsDeleted = message.IsDeleted,
                Reactions = message.Reactions?.Select(r => new MessageReactionDto
                {
                    Id = r.Id,
                    UserId = r.UserId,
                    UserName = r.User?.Name ?? "Unknown",
                    Emoji = r.Emoji,
                    CreatedAt = r.CreatedAt
                }).ToList() ?? new List<MessageReactionDto>()
            };
        }
    }
}