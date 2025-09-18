using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.Authorization;
using PingMe.Api.DTOs;
using PingMe.Api.Services;
using System.Security.Claims;

namespace PingMe.Api.Hubs
{
    [Authorize]
    public class ChatHub : Hub
    {
        private readonly IChatService _chatService;
        private readonly IUserService _userService;
        private readonly IConnectionService _connectionService;

        public ChatHub(IChatService chatService, IUserService userService, IConnectionService connectionService)
        {
            _chatService = chatService;
            _userService = userService;
            _connectionService = connectionService;
        }

        public override async Task OnConnectedAsync()
        {
            var userId = Context.UserIdentifier;
            
            if (!string.IsNullOrEmpty(userId))
            {
                try
                {
                    // Temporarily skip connection tracking to avoid database issues
                    // await _connectionService.AddConnectionAsync(userId, Context.ConnectionId, truncatedUserAgent);
                    
                    // Set user online
                    await _userService.SetUserOnlineAsync(userId, true);
                    
                    // Join user to their conversation groups
                    var userConversations = await _chatService.GetUserConversationsAsync(userId);
                    foreach (var conversation in userConversations)
                    {
                        await Groups.AddToGroupAsync(Context.ConnectionId, $"conversation_{conversation.Id}");
                    }
                    
                    // Get user details and notify all other users about this user coming online
                    var userDetails = await _userService.GetUserByIdAsync(userId);
                    if (userDetails != null)
                    {
                        await Clients.Others.SendAsync("UserOnline", new
                        {
                            Id = userDetails.Id,
                            Name = userDetails.Name,
                            Email = userDetails.Email,
                            Avatar = userDetails.Avatar,
                            IsOnline = true
                        });
                    }
                }
                catch (Exception ex)
                {
                    // Log error but don't disconnect user
                    Console.WriteLine($"Error in OnConnectedAsync: {ex.Message}");
                }
            }

            await base.OnConnectedAsync();
        }

        public override async Task OnDisconnectedAsync(Exception? exception)
        {
            var userId = Context.UserIdentifier;
            
            if (!string.IsNullOrEmpty(userId))
            {
                // Remove connection
                await _connectionService.RemoveConnectionAsync(Context.ConnectionId);
                
                // Check if user has other active connections
                var hasOtherConnections = await _connectionService.HasActiveConnectionsAsync(userId);
                if (!hasOtherConnections)
                {
                    // Set user offline if no other connections
                    await _userService.SetUserOnlineAsync(userId, false);
                    
                    // Get user details and notify all other users about this user going offline
                    var userDetails = await _userService.GetUserByIdAsync(userId);
                    if (userDetails != null)
                    {
                        await Clients.Others.SendAsync("UserOffline", new
                        {
                            Id = userDetails.Id,
                            Name = userDetails.Name,
                            Email = userDetails.Email,
                            Avatar = userDetails.Avatar,
                            IsOnline = false
                        });
                    }
                }
            }

            await base.OnDisconnectedAsync(exception);
        }

        public async Task SendMessage(SendMessageDto messageDto)
        {
            var userId = Context.UserIdentifier;
            if (string.IsNullOrEmpty(userId))
                return;

            try
            {
                var message = await _chatService.SendMessageAsync(userId, messageDto);
                
                // Send to all participants in the conversation with enhanced notification data
                await Clients.Group($"conversation_{messageDto.ConversationId}")
                    .SendAsync("MessageReceived", new
                    {
                        Id = message.Id,
                        Content = message.Content,
                        SenderName = message.SenderName,
                        SenderId = message.SenderId,
                        ConversationId = message.ConversationId,
                        SentAt = message.SentAt,
                        IsNotification = true // Flag to identify this as a notification-capable message
                    });
                
                // Update conversation last activity
                await Clients.Group($"conversation_{messageDto.ConversationId}")
                    .SendAsync("ConversationUpdated", messageDto.ConversationId);
            }
            catch (Exception ex)
            {
                await Clients.Caller.SendAsync("Error", $"Failed to send message: {ex.Message}");
            }
        }

        public async Task JoinConversation(string conversationId)
        {
            Console.WriteLine($"User {Context.UserIdentifier} joining conversation group: conversation_{conversationId}");
            await Groups.AddToGroupAsync(Context.ConnectionId, $"conversation_{conversationId}");
            Console.WriteLine($"User {Context.UserIdentifier} successfully added to group conversation_{conversationId}");
            
            await Clients.Group($"conversation_{conversationId}")
                .SendAsync("UserJoinedConversation", Context.UserIdentifier, conversationId);
        }

        public async Task LeaveConversation(string conversationId)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"conversation_{conversationId}");
            await Clients.Group($"conversation_{conversationId}")
                .SendAsync("UserLeftConversation", Context.UserIdentifier, conversationId);
        }

        public async Task StartTyping(string conversationId)
        {
            await Clients.OthersInGroup($"conversation_{conversationId}")
                .SendAsync("UserStartedTyping", Context.UserIdentifier, conversationId);
        }

        public async Task StopTyping(string conversationId)
        {
            await Clients.OthersInGroup($"conversation_{conversationId}")
                .SendAsync("UserStoppedTyping", Context.UserIdentifier, conversationId);
        }

        public async Task MarkAsRead(string conversationId, string messageId)
        {
            var userId = Context.UserIdentifier;
            if (string.IsNullOrEmpty(userId))
                return;

            try
            {
                await _chatService.MarkMessageAsReadAsync(userId, conversationId, messageId);
                
                await Clients.OthersInGroup($"conversation_{conversationId}")
                    .SendAsync("MessageRead", userId, messageId);
            }
            catch (Exception ex)
            {
                await Clients.Caller.SendAsync("Error", $"Failed to mark as read: {ex.Message}");
            }
        }

        public async Task AddReaction(string messageId, string emoji)
        {
            var userId = Context.UserIdentifier;
            if (string.IsNullOrEmpty(userId))
                return;

            try
            {
                var reaction = await _chatService.AddReactionAsync(userId, messageId, emoji);
                var message = await _chatService.GetMessageAsync(messageId);
                
                await Clients.Group($"conversation_{message.ConversationId}")
                    .SendAsync("ReactionAdded", reaction);
            }
            catch (Exception ex)
            {
                await Clients.Caller.SendAsync("Error", $"Failed to add reaction: {ex.Message}");
            }
        }

        public async Task RemoveReaction(string messageId, string emoji)
        {
            var userId = Context.UserIdentifier;
            if (string.IsNullOrEmpty(userId))
                return;

            try
            {
                await _chatService.RemoveReactionAsync(userId, messageId, emoji);
                var message = await _chatService.GetMessageAsync(messageId);
                
                await Clients.Group($"conversation_{message.ConversationId}")
                    .SendAsync("ReactionRemoved", userId, messageId, emoji);
            }
            catch (Exception ex)
            {
                await Clients.Caller.SendAsync("Error", $"Failed to remove reaction: {ex.Message}");
            }
        }
    }
}