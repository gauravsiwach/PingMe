using System.ComponentModel.DataAnnotations;

namespace PingMe.Api.Models
{
    public class Conversation
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        
        [MaxLength(100)]
        public string? Name { get; set; } // For group chats
        
        public bool IsGroup { get; set; } = false;
        
        [MaxLength(500)]
        public string? Avatar { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
        
        // Navigation properties
        public virtual ICollection<ConversationParticipant> Participants { get; set; } = new List<ConversationParticipant>();
        public virtual ICollection<Message> Messages { get; set; } = new List<Message>();
    }
}