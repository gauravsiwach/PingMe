using System.ComponentModel.DataAnnotations;

namespace PingMe.Api.Models
{
    public class MessageReaction
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        
        [Required]
        public string MessageId { get; set; } = string.Empty;
        
        [Required]
        public string UserId { get; set; } = string.Empty;
        
        [Required]
        [MaxLength(10)]
        public string Emoji { get; set; } = string.Empty; // 👍, ❤️, 😂, etc.
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        // Navigation properties
        public virtual Message Message { get; set; } = null!;
        public virtual User User { get; set; } = null!;
    }
}