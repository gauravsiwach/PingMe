using System.ComponentModel.DataAnnotations;

namespace PingMe.Api.Models
{
    public class ConversationParticipant
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        
        [Required]
        public string UserId { get; set; } = string.Empty;
        
        [Required]
        public string ConversationId { get; set; } = string.Empty;
        
        public DateTime JoinedAt { get; set; } = DateTime.UtcNow;
        public DateTime? LastReadAt { get; set; }
        public bool IsAdmin { get; set; } = false;
        public bool IsMuted { get; set; } = false;
        
        // Navigation properties
        public virtual User User { get; set; } = null!;
        public virtual Conversation Conversation { get; set; } = null!;
    }
}