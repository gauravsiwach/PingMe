using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using System.Security.Claims;
using PingMe.Api.DTOs;
using PingMe.Api.Services;
using PingMe.Api.Hubs;

namespace PingMe.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ChatController : ControllerBase
    {
        private readonly IChatService _chatService;
        private readonly IHubContext<ChatHub> _hubContext;

        public ChatController(IChatService chatService, IHubContext<ChatHub> hubContext)
        {
            _chatService = chatService;
            _hubContext = hubContext;
        }

        [HttpGet("conversations")]
        public async Task<ActionResult<IEnumerable<ConversationListDto>>> GetUserConversations()
        {
            try
            {
                var userId = GetCurrentUserId();
                var conversations = await _chatService.GetUserConversationsAsync(userId);
                return Ok(conversations);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Failed to get conversations: {ex.Message}");
            }
        }

        [HttpPost("conversations")]
        public async Task<ActionResult<ConversationDto>> CreateConversation([FromBody] CreateConversationDto createConversationDto)
        {
            try
            {
                var userId = GetCurrentUserId();
                var conversation = await _chatService.CreateConversationAsync(userId, createConversationDto);

                // Notify participants via SignalR
                await _hubContext.Clients.Group($"conversation_{conversation.Id}")
                    .SendAsync("ConversationCreated", conversation);

                return Ok(conversation);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Failed to create conversation: {ex.Message}");
            }
        }

        [HttpGet("conversations/{conversationId}")]
        public async Task<ActionResult<ConversationDto>> GetConversation(string conversationId)
        {
            try
            {
                var userId = GetCurrentUserId();
                var conversation = await _chatService.GetConversationAsync(conversationId, userId);
                
                if (conversation == null)
                {
                    return NotFound("Conversation not found or you don't have access");
                }

                return Ok(conversation);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Failed to get conversation: {ex.Message}");
            }
        }

        [HttpGet("conversations/{conversationId}/messages")]
        public async Task<ActionResult<IEnumerable<MessageDto>>> GetConversationMessages(string conversationId, [FromQuery] int page = 1, [FromQuery] int pageSize = 50)
        {
            try
            {
                var userId = GetCurrentUserId();
                var messages = await _chatService.GetConversationMessagesAsync(conversationId, userId, page, pageSize);
                return Ok(messages);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Failed to get messages: {ex.Message}");
            }
        }

        [HttpPost("messages")]
        public async Task<ActionResult<MessageDto>> SendMessage([FromBody] SendMessageDto sendMessageDto)
        {
            try
            {
                var userId = GetCurrentUserId();
                var message = await _chatService.SendMessageAsync(userId, sendMessageDto);

                // Debug: Log the SignalR broadcast
                Console.WriteLine($"Broadcasting message to group: conversation_{sendMessageDto.ConversationId}");
                Console.WriteLine($"Message content: {message.Content}");

                // Send real-time notification via SignalR
                await _hubContext.Clients.Group($"conversation_{sendMessageDto.ConversationId}")
                    .SendAsync("MessageReceived", message);

                Console.WriteLine("SignalR broadcast completed");

                return Ok(message);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"SendMessage error: {ex.Message}");
                return StatusCode(500, $"Failed to send message: {ex.Message}");
            }
        }

        [HttpPost("messages/{messageId}/reactions")]
        public async Task<ActionResult<MessageReactionDto>> AddReaction(string messageId, [FromBody] AddReactionDto addReactionDto)
        {
            try
            {
                var userId = GetCurrentUserId();
                var reaction = await _chatService.AddReactionAsync(userId, messageId, addReactionDto.Emoji);

                // Notify via SignalR
                await _hubContext.Clients.Group($"message_{messageId}")
                    .SendAsync("ReactionAdded", reaction);

                return Ok(reaction);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Failed to add reaction: {ex.Message}");
            }
        }

        [HttpDelete("messages/{messageId}/reactions/{emoji}")]
        public async Task<ActionResult> RemoveReaction(string messageId, string emoji)
        {
            try
            {
                var userId = GetCurrentUserId();
                await _chatService.RemoveReactionAsync(userId, messageId, emoji);

                // Notify via SignalR
                await _hubContext.Clients.Group($"message_{messageId}")
                    .SendAsync("ReactionRemoved", new { UserId = userId, MessageId = messageId, Emoji = emoji });

                return Ok();
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Failed to remove reaction: {ex.Message}");
            }
        }

        private string GetCurrentUserId()
        {
            return User.FindFirst(ClaimTypes.NameIdentifier)?.Value 
                ?? throw new UnauthorizedAccessException("User ID not found in token");
        }
    }

    // DTOs for requests
    public class AddReactionDto
    {
        public string Emoji { get; set; } = string.Empty;
    }
}