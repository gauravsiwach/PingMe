# GitHub Copilot Instructions for this Repository

## Project Overview
This repository contains the source code for chat applications, including both frontend and backend components. The project is built using React for the frontend and dotnet for the backend. The application allows users to send and receive messages in real-time, manage user authentication, and handle various chat functionalities.

## Key Features
- oauth-based user authentication
- Real-time messaging with signlr

## Technology Stack
- Frontend: React
- Backend: dotnet
- Real-time communication: signlr
- Database: Sql Server

## Frontend Architecture
   - Components-based architecture

## Rules and Guidelines for Frontend code
- Follow React best practices and design patterns.
- Ensure components are reusable and maintainable.
- Use functional components and hooks where appropriate.
- Use styled-components
- Frontend components folder structure:
   - components/
      FeatureComponent/
         FeatureComponent.js, featureComponent.jsx
         styles/
            FeatureComponent.styles.js
         __tests__/
            FeatureComponent.test.js
- Write reusable components and avoid code duplication.
- Ensure not to include any sensitive information or hardcoded values in the code.
- Ensure should not generate the code that can lead to security vulnerabilities, open-source license violations, or any other legal issues. 


## Backend Architecture
   - Layered architecture (Controllers, Services, Repositories, Models, DTO, Data, Hubs)
   - RESTful API design
## Architecture Patterns
   - Repository Pattern
   - Service Layer Pattern
   - Dependency Injection
## Data Access Architecture
   - Entity Framework Core with Code-First approach
   - LINQ for querying data
## Real-time Communication
   - Signlr Hub Pattern for managing real-time connections and messaging
## Authentication and Authorization
   - OAuth 2.0 for secure user authentication
   - JWT for token-based authorization

## Rules and Guidelines for Backend code
- Follow dotnet best practices and design patterns.
- Ensure code is modular, maintainable, and testable.
- Use async/await for asynchronous operations when ever applicable.
- Follow SOLID principles and clean code practices.


## Must follow for both Frontend and Backend code
- Make sure do not be oversmart, ask before move to next step.
- used optimize token usage.
- do not go into long chain of tasks, break them into smaller tasks.
- e.g: if user ask to create a File or test or feature, analsyze and ask user input and kind of short questions before proceed.