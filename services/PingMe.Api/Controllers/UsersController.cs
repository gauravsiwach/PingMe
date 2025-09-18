using Microsoft.AspNetCore.Mvc;
using PingMe.Api.DTOs;
using PingMe.Api.Models;
using PingMe.Api.Services;

namespace PingMe.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly IUserService _userService;

        public UsersController(IUserService userService)
        {
            _userService = userService;
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<UserDto>> GetUser(string id)
        {
            var user = await _userService.GetUserByIdAsync(id);
            if (user == null)
                return NotFound();
            
            return Ok(user);
        }

        [HttpGet]
        public async Task<ActionResult<List<UserDto>>> GetUsers([FromQuery] int page = 1, [FromQuery] int pageSize = 50, [FromQuery] string? excludeUserId = null)
        {
            var users = await _userService.GetUsersAsync(page, pageSize, excludeUserId);
            return Ok(users);
        }

        [HttpPost]
        public async Task<ActionResult<UserDto>> CreateUser(CreateUserDto createUserDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            try
            {
                var user = new User
                {
                    Name = createUserDto.Name,
                    Email = createUserDto.Email,
                    Avatar = createUserDto.Avatar,
                    Provider = createUserDto.Provider,
                    ProviderId = createUserDto.ProviderId
                };

                var createdUser = await _userService.CreateUserAsync(user);
                var userDto = new UserDto
                {
                    Id = createdUser.Id,
                    Name = createdUser.Name,
                    Email = createdUser.Email,
                    Avatar = createdUser.Avatar,
                    Provider = createdUser.Provider,
                    CreatedAt = createdUser.CreatedAt,
                    LastSeen = createdUser.LastSeen,
                    IsOnline = createdUser.IsOnline
                };
                return CreatedAtAction(nameof(GetUser), new { id = userDto.Id }, userDto);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("search")]
        public async Task<ActionResult<List<UserDto>>> SearchUsers([FromQuery] string searchTerm, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
        {
            if (string.IsNullOrWhiteSpace(searchTerm))
                return BadRequest("Search term is required");

            var users = await _userService.SearchUsersAsync(searchTerm, page, pageSize);
            return Ok(users);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<UserDto>> UpdateUser(string id, UpdateUserDto updateUserDto)
        {
            // Get existing user
            var existingUser = await _userService.GetUserByIdAsync(id);
            if (existingUser == null)
                return NotFound();

            // Update fields
            var userModel = await _userService.GetUserByEmailAsync(existingUser.Email);
            if (userModel == null) return NotFound();

            if (!string.IsNullOrEmpty(updateUserDto.Name))
                userModel.Name = updateUserDto.Name;
            
            if (updateUserDto.Avatar != null)
                userModel.Avatar = updateUserDto.Avatar;

            // Save changes
            var updatedUser = await _userService.UpdateUserAsync(userModel);
            
            return Ok(new UserDto
            {
                Id = updatedUser.Id,
                Name = updatedUser.Name,
                Email = updatedUser.Email,
                Avatar = updatedUser.Avatar,
                Provider = updatedUser.Provider,
                CreatedAt = updatedUser.CreatedAt,
                LastSeen = updatedUser.LastSeen,
                IsOnline = updatedUser.IsOnline
            });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteUser(string id)
        {
            try
            {
                var result = await _userService.DeleteUserAsync(id);
                if (!result)
                    return NotFound(new { message = $"User with ID {id} not found" });
                
                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while deleting the user", details = ex.Message });
            }
        }
    }
}