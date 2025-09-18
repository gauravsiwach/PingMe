namespace PingMe.Api.DTOs
{
    public class UserDto
    {
        public string Id { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Avatar { get; set; }
        public string Provider { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime LastSeen { get; set; }
        public bool IsOnline { get; set; }
        
        // Additional properties for compatibility - using setters for Auth controllers
        public string DisplayName { get; set; } = string.Empty;
        public string? AvatarUrl { get; set; }
        public DateTime LastActiveAt { get; set; }
    }
    
    public class CreateUserDto
    {
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Avatar { get; set; }
        public string Provider { get; set; } = "guest";
        public string? ProviderId { get; set; }
    }
    
    public class UpdateUserDto
    {
        public string? Name { get; set; }
        public string? Avatar { get; set; }
    }
}