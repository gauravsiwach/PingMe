using System.ComponentModel.DataAnnotations;

namespace PingMe.Api.Models
{
    public class UserConnection
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        
        [Required]
        public string UserId { get; set; } = string.Empty;
        
        [Required]
        [MaxLength(200)]
        public string ConnectionId { get; set; } = string.Empty; // SignalR connection ID
        
        [MaxLength(500)]
        public string? UserAgent { get; set; }
        
        public DateTime ConnectedAt { get; set; } = DateTime.UtcNow;
        public DateTime LastActiveAt { get; set; } = DateTime.UtcNow;
        
        // Navigation properties
        public virtual User User { get; set; } = null!;
    }
}