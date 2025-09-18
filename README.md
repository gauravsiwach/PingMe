# 💬 PingMe - Real-Time Chat Application

A modern, full-stack chat application built with React and .NET, featuring real-time messaging, Google OAuth authentication, and persistent message storage.

![PingMe Demo](https://via.placeholder.com/800x400/4285f4/ffffff?text=PingMe+Chat+Application)

## 🚀 Features

- 💬 **Real-Time Messaging** - Instant message delivery using SignalR
- 🔐 **Authentication** - Google OAuth & Guest login support
- 💾 **Message Persistence** - All messages saved to SQL Server database
- 👥 **User Management** - Search and connect with other users
- 🎨 **Modern UI** - Responsive design with styled-components
- 🔄 **Auto-Reconnection** - Robust connection handling
- 🌐 **Cross-Platform** - Web-based, works on all devices

## 🏗️ High-Level Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Client  │    │   .NET Web API  │    │  SQL Server DB  │
│                 │    │                 │    │                 │
│  ┌───────────┐  │    │  ┌───────────┐  │    │  ┌───────────┐  │
│  │    UI     │  │◄──►│  │Controllers│  │◄──►│  │   Users   │  │
│  │Components │  │    │  │           │  │    │  │           │  │
│  └───────────┘  │    │  └───────────┘  │    │  └───────────┘  │
│                 │    │                 │    │                 │
│  ┌───────────┐  │    │  ┌───────────┐  │    │  ┌───────────┐  │
│  │ SignalR   │  │◄──►│  │  SignalR  │  │    │  │Conversations│  │
│  │ Client    │  │    │  │    Hub    │  │    │  │           │  │
│  └───────────┘  │    │  └───────────┘  │    │  └───────────┘  │
│                 │    │                 │    │                 │
│  ┌───────────┐  │    │  ┌───────────┐  │    │  ┌───────────┐  │
│  │API Service│  │    │  │ Services  │  │    │  │  Messages │  │
│  │           │  │    │  │Repository │  │    │  │           │  │
│  └───────────┘  │    │  └───────────┘  │    │  └───────────┘  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
        │                       │                       │
        │                       │                       │
    Port 5173              Port 5085               LocalDB
   (Development)          (Development)          (Development)
```

## 🛠️ Technology Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 19.x | UI Framework |
| **Vite** | 7.x | Build Tool & Dev Server |
| **styled-components** | Latest | CSS-in-JS Styling |
| **@microsoft/signalr** | Latest | Real-time Communication |
| **@react-oauth/google** | Latest | Google Authentication |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| **.NET** | 9.0 | Web API Framework |
| **Entity Framework Core** | 9.x | ORM & Database Access |
| **SignalR** | 9.x | Real-time Communication Hub |
| **JWT Bearer** | Latest | Authentication & Authorization |
| **Swagger/OpenAPI** | Latest | API Documentation |

### Database
| Technology | Purpose |
|------------|---------|
| **SQL Server LocalDB** | Development Database |
| **Entity Framework Migrations** | Schema Management |

### Development Tools
| Tool | Purpose |
|------|---------|
| **VS Code** | IDE |
| **GitHub Copilot** | AI-Assisted Development |
| **npm** | Frontend Package Management |
| **NuGet** | Backend Package Management |

## 📁 Project Structure

```
PingMe/
├── 📁 client/                    # React Frontend Application
│   ├── 📁 src/
│   │   ├── 📁 components/        # Reusable UI Components
│   │   │   ├── 📁 Auth/          # Authentication Components
│   │   │   ├── 📁 Chat/          # Chat Interface Components
│   │   │   ├── 📁 ChatList/      # Conversation List Components
│   │   │   ├── 📁 SearchUser/    # User Search Components
│   │   │   └── 📁 Sidebar/       # Navigation Components
│   │   ├── 📁 services/          # API Communication Layer
│   │   │   └── api.js            # Centralized API Service
│   │   ├── 📁 contexts/          # React Context Providers
│   │   └── App.jsx               # Main Application Component
│   ├── package.json              # Frontend Dependencies
│   └── vite.config.js            # Build Configuration
│
├── 📁 services/                  # Backend .NET Application
│   └── 📁 PingMe.Api/
│       ├── 📁 Controllers/       # REST API Endpoints
│       │   ├── AuthController.cs
│       │   ├── ChatController.cs
│       │   ├── UsersController.cs
│       │   └── HealthController.cs
│       ├── 📁 Hubs/              # SignalR Real-time Hubs
│       │   └── ChatHub.cs
│       ├── 📁 Services/          # Business Logic Layer
│       │   ├── IChatService.cs
│       │   ├── ChatService.cs
│       │   ├── IUserService.cs
│       │   └── UserService.cs
│       ├── 📁 Repositories/      # Data Access Layer
│       │   ├── IUserRepository.cs
│       │   ├── UserRepository.cs
│       │   ├── IConversationRepository.cs
│       │   └── ConversationRepository.cs
│       ├── 📁 Models/            # Database Entity Models
│       │   ├── User.cs
│       │   ├── Conversation.cs
│       │   ├── Message.cs
│       │   └── UserConnection.cs
│       ├── 📁 DTOs/              # Data Transfer Objects
│       │   ├── UserDtos.cs
│       │   ├── MessageDtos.cs
│       │   └── ConversationDtos.cs
│       ├── 📁 Data/              # Database Context
│       │   └── ChatDbContext.cs
│       ├── Program.cs            # Application Entry Point
│       └── appsettings.json      # Configuration
│
├── 📁 .github/                   # GitHub Configuration
│   └── copilot-instructions.md   # AI Development Guidelines
│
├── PingMe.sln                    # Solution File
└── README.md                     # Project Documentation
```

## 🔄 Data Flow Architecture

### Message Flow
```
User Types Message
       ↓
React Component (ChatWindow)
       ↓
API Service (sendMessage)
       ↓
.NET Controller (ChatController)
       ↓
Business Service (ChatService)
       ↓
Repository (MessageRepository)
       ↓
Entity Framework → SQL Server
       ↓
SignalR Hub (ChatHub)
       ↓
SignalR Client (React)
       ↓
UI Update (Real-time)
```

### Authentication Flow
```
User Login (Google OAuth)
       ↓
React OAuth Component
       ↓
Google OAuth Provider
       ↓
.NET Auth Controller
       ↓
JWT Token Generation
       ↓
Token Storage (localStorage)
       ↓
API Requests (Authorization Header)
       ↓
SignalR Connection (JWT)
```

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18+ and npm
- **.NET 9.0 SDK**
- **SQL Server LocalDB** (included with Visual Studio)
- **VS Code** (recommended)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd PingMe
   ```

2. **Setup Backend**
   ```bash
   cd services/PingMe.Api
   dotnet restore
   dotnet run
   ```
   Backend will start on: `http://localhost:5085`

3. **Setup Frontend**
   ```bash
   cd client
   npm install
   npm run dev
   ```
   Frontend will start on: `http://localhost:5173`

### Environment Configuration

1. **Backend Configuration** (`appsettings.json`):
   ```json
   {
     "ConnectionStrings": {
       "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=PingMeDb;Trusted_Connection=true"
     },
     "Jwt": {
       "SecretKey": "your-secret-key",
       "Issuer": "PingMe.Api",
       "Audience": "PingMe.Client"
     },
     "Google": {
       "ClientId": "your-google-client-id"
     }
   }
   ```

2. **Frontend Configuration** (`.env`):
   ```env
   VITE_GOOGLE_CLIENT_ID=your-google-client-id
   VITE_API_BASE_URL=http://localhost:5085/api
   ```

## 🔧 Development

### Running Both Applications
```bash
# Terminal 1 - Backend
cd services/PingMe.Api
dotnet run

# Terminal 2 - Frontend  
cd client
npm run dev
```

### Database Management
```bash
# Create new migration
dotnet ef migrations add MigrationName

# Update database
dotnet ef database update
```

### API Documentation
- **Swagger UI**: `http://localhost:5085/swagger`
- **OpenAPI JSON**: `http://localhost:5085/swagger/v1/swagger.json`

## 📊 Database Schema

### Core Tables
- **Users** - User profiles and authentication data
- **Conversations** - Chat rooms and group information
- **Messages** - Chat messages with content and metadata
- **ConversationParticipants** - User-conversation relationships
- **UserConnections** - Active SignalR connections
- **MessageReactions** - Message reactions and emojis

### Relationships
```sql
Users (1) ←→ (N) ConversationParticipants (N) ←→ (1) Conversations
Users (1) ←→ (N) Messages (N) ←→ (1) Conversations
Users (1) ←→ (N) MessageReactions (N) ←→ (1) Messages
Users (1) ←→ (N) UserConnections
```

## 🔐 Security Features

- **JWT Authentication** - Secure token-based auth
- **Google OAuth Integration** - Trusted third-party authentication
- **CORS Configuration** - Controlled cross-origin requests
- **Input Validation** - DTO validation and sanitization
- **SQL Injection Prevention** - Entity Framework parameterized queries

## 🎯 Key Features Implementation

### Real-Time Messaging
- **SignalR Hubs** for bidirectional communication
- **Connection Groups** for conversation-based messaging
- **Automatic Reconnection** with exponential backoff

### User Experience
- **Responsive Design** with styled-components
- **Avatar Support** with fallback handling
- **Message Timestamps** and delivery status
- **Online Presence** indicators

### Performance
- **Optimistic UI Updates** for instant feedback
- **Lazy Loading** for message history
- **Connection Pooling** for database efficiency

## 🧪 Testing

### Manual Testing
1. **Authentication**: Test Google OAuth and guest login
2. **Real-time Messaging**: Open multiple browser tabs
3. **Persistence**: Refresh browser and verify message history
4. **Error Handling**: Test network disconnections

### API Testing
- Use **Swagger UI** for endpoint testing
- **Postman** collection available for comprehensive testing

## 🐳 Deployment

### Docker Support (Planned)
```dockerfile
# Multi-stage build for production deployment
# Single container with both frontend and backend
```

### Production Considerations
- **Database**: Migrate to Azure SQL or SQL Server
- **Authentication**: Configure production OAuth credentials
- **HTTPS**: Enable SSL/TLS certificates
- **Scaling**: Consider SignalR backplane for multiple instances

## 🤝 Contributing

1. **Follow GitHub Copilot Instructions** in `.github/copilot-instructions.md`
2. **Use Consistent Patterns**:
   - Repository → Service → Controller architecture
   - styled-components for React styling
   - `pingme_token` for JWT storage
   - Proper error handling with try-catch blocks

3. **Code Style**:
   - Use async/await for asynchronous operations
   - Add meaningful console logs for debugging
   - Follow consistent naming conventions

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **SignalR** for real-time communication capabilities
- **Entity Framework** for robust database operations
- **styled-components** for component-based styling
- **React** and **.NET** communities for excellent documentation

---

**Built with ❤️ using React, .NET, and SignalR**