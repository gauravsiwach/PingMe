using System.ComponentModel.DataAnnotations;

namespace PingMe.Api.Models
{
    public class Message
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        
        [Required]
        public string ConversationId { get; set; } = string.Empty;
        
        [Required]
        public string SenderId { get; set; } = string.Empty;
        
        [Required]
        [MaxLength(4000)]
        public string Content { get; set; } = string.Empty;
        
        public MessageType Type { get; set; } = MessageType.Text;
        
        [MaxLength(500)]
        public string? AttachmentUrl { get; set; }
        
        [MaxLength(100)]
        public string? AttachmentName { get; set; }
        
        public long? AttachmentSize { get; set; }
        
        public DateTime SentAt { get; set; } = DateTime.UtcNow;
        public DateTime? EditedAt { get; set; }
        public bool IsDeleted { get; set; } = false;
        
        // Navigation properties
        public virtual Conversation Conversation { get; set; } = null!;
        public virtual User Sender { get; set; } = null!;
        public virtual ICollection<MessageReaction> Reactions { get; set; } = new List<MessageReaction>();
    }
    
    public enum MessageType
    {
        Text = 0,
        Image = 1,
        File = 2,
        Audio = 3,
        Video = 4,
        System = 5
    }
}