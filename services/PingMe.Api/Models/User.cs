using System.ComponentModel.DataAnnotations;

namespace PingMe.Api.Models
{
    public class User
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        
        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;
        
        [Required]
        [EmailAddress]
        [MaxLength(150)]
        public string Email { get; set; } = string.Empty;
        
        [MaxLength(500)]
        public string? Avatar { get; set; }
        
        // Additional properties for compatibility
        public string DisplayName => Name;
        public string? AvatarUrl => Avatar;
        public DateTime LastActiveAt => LastSeen;
        
        [MaxLength(50)]
        public string Provider { get; set; } = "guest"; // google, guest
        
        [MaxLength(200)]
        public string? ProviderId { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime LastSeen { get; set; } = DateTime.UtcNow;
        public bool IsOnline { get; set; } = false;
        
        // Navigation properties
        public virtual ICollection<ConversationParticipant> ConversationParticipants { get; set; } = new List<ConversationParticipant>();
        public virtual ICollection<Message> SentMessages { get; set; } = new List<Message>();
        public virtual ICollection<UserConnection> Connections { get; set; } = new List<UserConnection>();
    }
}