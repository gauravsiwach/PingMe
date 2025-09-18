# PingMe Chat Application - GitHub Copilot Instructions

## 🚨 **MANDATORY RULES - ALWAYS FOLLOW THESE PATTERNS**

### **CRITICAL: All code suggestions MUST follow these patterns:**
- ✅ Use `pingme_token` for JWT storage (NEVER `authToken`)
- ✅ Use `useRef` for SignalR current conversation references
- ✅ Follow Repository → Service → Controller architecture in .NET
- ✅ Use styled-components for ALL React styling
- ✅ Add console.log debugging for SignalR events
- ✅ Use proper error handling with try-catch blocks
- ✅ Follow DTOs for API request/response structure
- ✅ Implement proper notification system for real-time events
- ✅ Use custom hooks for complex state management (useNotifications)

### **NEVER suggest code that:**
- ❌ Uses inline styles instead of styled-components
- ❌ Bypasses the repository pattern
- ❌ Missing error handling
- ❌ Inconsistent token naming
- ❌ Missing SignalR group management
- ❌ Ignores notification patterns for real-time events

## 🎯 Project Overview
PingMe is a modern real-time chat application built with React frontend and .NET backend, featuring Google OAuth authentication, SignalR real-time messaging, comprehensive notification system, and SQL Server database persistence.

## 📁 Project Structure
```
PingMe/
├── .gitignore              # Comprehensive gitignore for .NET + Node.js
├── client/                 # React 19 + Vite frontend
│   ├── src/
│   │   ├── components/     # UI components (styled-components)
│   │   │   ├── Notifications/  # Notification system components
│   │   │   ├── Chat/       # Chat-related components
│   │   │   └── Auth/       # Authentication components
│   │   ├── hooks/          # Custom React hooks (useNotifications)
│   │   ├── services/       # API service layer
│   │   └── contexts/       # React contexts
├── services/
│   ├── .gitignore          # .NET specific ignores
│   └── PingMe.Api/        # .NET 9 Web API backend
│       ├── Controllers/    # REST API endpoints
│       ├── Hubs/          # SignalR hubs with notification support
│       ├── Services/      # Business logic
│       ├── Repositories/  # Data access layer
│       ├── Models/        # Entity models
│       └── DTOs/          # Data transfer objects
└── .github/               # GitHub configuration
```

## 🔧 Technology Stack

### Frontend
- **Framework:** React 19 with Vite
- **Styling:** styled-components (CSS-in-JS)
- **Authentication:** Google OAuth (@react-oauth/google)
- **Real-time:** SignalR client (@microsoft/signalr)
- **State Management:** React hooks (useState, useEffect, useRef)
- **Notifications:** Custom useNotifications hook with NotificationSystem component

### Backend
- **Framework:** .NET 9 Web API
- **Database:** Entity Framework Core with SQL Server LocalDB
- **Real-time:** SignalR Hub with notification broadcasting
- **Authentication:** JWT Bearer tokens
- **Architecture:** Repository pattern with service layer
- **Deployment:** Docker support for MVP single-container deployment

## 📋 Development Guidelines

### 🎨 Frontend Rules
1. **Component Structure:**
   - Use functional components with hooks
   - Implement styled-components for styling
   - Follow React best practices (useRef for SignalR handlers)
   - Maintain consistent file naming (PascalCase for components)

2. **State Management:**
   - Use useState for local state
   - Use useRef for values needed in event handlers (like SignalR)
   - Implement proper cleanup in useEffect

3. **API Integration:**
   - Use the centralized `apiService` in `/services/api.js`
   - Handle JWT tokens consistently with `pingme_token` key
   - Implement proper error handling for all API calls

4. **SignalR Implementation:**
   - Use useRef for current conversation to avoid stale closures
   - Implement proper connection lifecycle management
   - Add debugging logs for troubleshooting
   - Handle notification events (NewUserJoined, UserOnline, UserOffline)

5. **Notification System:**
   - Use useNotifications hook for notification state management
   - Implement NotificationSystem component for UI display
   - Show notifications only when user isn't in active conversation
   - Handle notification click actions (navigation to conversations)

### 🏗️ Backend Rules
1. **Architecture:**
   - Follow Repository pattern for data access
   - Implement service layer for business logic
   - Use DTOs for API responses/requests
   - Maintain separation of concerns

2. **Database:**
   - Use Entity Framework Core with Code First approach
   - Implement proper relationships and constraints
   - Handle field length limits (UserAgent max 500 chars)
   - Use migrations for schema changes

3. **SignalR:**
   - Implement proper group management for conversations
   - Use JWT authentication for SignalR connections
   - Add error handling and logging
   - Broadcast to conversation groups for real-time messaging
   - Send user presence notifications (online/offline)
   - Notify all users when new users join the platform

4. **API Design:**
   - Use RESTful conventions
   - Implement proper HTTP status codes
   - Add comprehensive error handling
   - Include Swagger documentation

### 🔐 Authentication & Security
- **JWT Tokens:** Use consistent token storage (`pingme_token`)
- **Google OAuth:** Implement proper token verification
- **Guest Login:** Support guest users with temporary tokens
- **SignalR Auth:** Use JWT tokens for SignalR hub authentication

### 📊 Database Schema
- **Users:** Profile information, OAuth provider data
- **Conversations:** Chat rooms with participants
- **Messages:** Chat messages with attachments support
- **UserConnections:** SignalR connection tracking

### 🚀 Real-time Features
- **Message Broadcasting:** Instant message delivery via SignalR
- **Conversation Groups:** Users automatically join conversation groups
- **Online Presence:** Track user online/offline status with notifications
- **User Notifications:** Real-time notifications for new users, messages, and presence
- **Smart Notifications:** Context-aware notifications (only when not in active chat)
- **Notification System:** Badge counter, toast notifications, and notification list

## 🔍 Debugging Guidelines
- Add console logs for SignalR events and API calls
- Use browser DevTools for frontend debugging
- Monitor backend logs for database operations
- Test with multiple browser tabs for real-time features

## 📦 Dependencies Management
- **Frontend:** npm with package.json, Vite for development
- **Backend:** .NET CLI with .csproj files, NuGet packages
- **Database:** SQL Server LocalDB for development

## 📂 File Management & Git
- **Comprehensive .gitignore:** Excludes node_modules, bin/, obj/, *.dll, *.cache, .vs/, etc.
- **Environment Files:** .env.example provided, actual .env files ignored
- **Build Artifacts:** All build outputs and temporary files properly ignored
- **IDE Settings:** Visual Studio and VS Code specific files excluded

## 🎯 Current Status
- ✅ Authentication (Google OAuth + Guest)
- ✅ Real-time messaging with database persistence
- ✅ User management and conversation handling
- ✅ SignalR connection stability
- ✅ Comprehensive notification system (new users, messages, presence)
- ✅ Production-ready gitignore configuration
- 🔄 Working on Docker containerization and deployment

## 🛠️ Common Issues & Solutions
1. **SignalR 401 Errors:** Check JWT token storage consistency
2. **Message not displaying:** Verify useRef for currentConversation
3. **Database field truncation:** Ensure proper field length limits
4. **CORS Issues:** Verify frontend/backend URL configuration

## 💡 Code Style Preferences
- Use async/await for asynchronous operations
- Implement proper error handling with try-catch blocks
- Add meaningful console logs for debugging
- Follow consistent naming conventions
- Write clean, readable code with proper commenting
