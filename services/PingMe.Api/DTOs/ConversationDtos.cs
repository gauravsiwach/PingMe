namespace PingMe.Api.DTOs
{
    public class ConversationDto
    {
        public string Id { get; set; } = string.Empty;
        public string? Name { get; set; }
        public bool IsGroup { get; set; }
        public string? Avatar { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public List<UserDto> Participants { get; set; } = new();
        public MessageDto? LastMessage { get; set; }
        public int UnreadCount { get; set; }
    }
    
    public class CreateConversationDto
    {
        public string? Name { get; set; }
        public bool IsGroup { get; set; } = false;
        public List<string> ParticipantIds { get; set; } = new();
    }
    
    public class ConversationListDto
    {
        public string Id { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string? Avatar { get; set; }
        public bool IsGroup { get; set; }
        public DateTime UpdatedAt { get; set; }
        public string? LastMessage { get; set; }
        public string? LastMessageSender { get; set; }
        public DateTime? LastMessageTime { get; set; }
        public int UnreadCount { get; set; }
        public List<UserDto> Participants { get; set; } = new();
    }
}