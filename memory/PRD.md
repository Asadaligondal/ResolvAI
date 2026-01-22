# ResolvAI - Product Requirements Document

## Original Problem Statement
Build ResolvAI - an Autonomous Support Agent Platform. A production-grade, full-stack SaaS application that orchestrates AI agents using LangGraph and RAG. High-end "Vercel/Linear" style with dark mode default, slate/indigo color palette, crisp typography (Inter), glass-morphism effects, and subtle animations.

## User Choices
- **LLM Integration**: OpenAI (user will provide their own API key)
- **Authentication**: JWT-based custom auth
- **Database**: External MongoDB support (connection URI in Settings)
- **Aesthetics**: Modern dark theme with advanced animations

## Architecture

### Tech Stack
- **Frontend**: React 19, TailwindCSS, shadcn/ui, Framer Motion, ReactFlow
- **Backend**: FastAPI (Python)
- **Database**: MongoDB (Motor async driver)
- **Auth**: JWT (PyJWT, bcrypt, passlib)
- **State Management**: TanStack Query (React Query)
- **Routing**: React Router v6

### API Endpoints (All prefixed with /api)
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /auth/me` - Get current user
- `GET /settings` - Get user settings
- `PUT /settings` - Update API keys
- `GET /documents` - List documents
- `POST /documents` - Create document
- `POST /documents/upload` - Upload file
- `DELETE /documents/{id}` - Delete document
- `POST /chat` - Send chat message (RAG pipeline)
- `GET /chat/history` - Get chat history
- `GET /dashboard/stats` - Get dashboard statistics
- `GET /dashboard/activity` - Get activity log

## User Personas
1. **DevOps Engineers** - Need AI agents to automate support ticket resolution
2. **Customer Support Teams** - Use AI to handle first-line support inquiries
3. **Developers** - Building and testing AI support agents

## Core Requirements

### Implemented Features ✅
1. **Landing Page** - Hero section, feature grid, social proof, CTA
2. **Authentication** - Complete JWT auth flow (register, login, logout)
3. **Dashboard** - Stats cards (Total Queries, Resolution Rate, Latency, Cost Saved), Activity feed
4. **Agent Studio** - Chat interface with RAG pipeline, Graph visualization (ReactFlow), Logs viewer
5. **Knowledge Base** - Document upload, management table, drag & drop
6. **Settings** - OpenAI API Key, MongoDB URI, Tavily API Key configuration

### UI/UX Features ✅
- Dark mode theme (slate/indigo palette)
- Glass-morphism effects
- Framer Motion animations
- Responsive sidebar navigation
- Breadcrumb navigation
- Toast notifications (Sonner)

## What's Been Implemented
**Date: January 22, 2026**

### Backend
- FastAPI server with JWT authentication
- MongoDB integration for all data persistence
- User management with password hashing
- Settings storage for API keys
- Document management (CRUD + file upload)
- Chat endpoint with OpenAI integration
- Activity logging system
- Dashboard statistics

### Frontend
- Complete multi-page React application
- Protected routes with auth context
- Responsive layout with collapsible sidebar
- All 6 pages fully functional:
  - Landing Page
  - Login/Signup
  - Dashboard
  - Agent Studio (Chat + Graph + Logs)
  - Knowledge Base
  - Settings

## Prioritized Backlog

### P0 (Critical) - DONE ✅
- [x] JWT Authentication
- [x] Basic CRUD operations
- [x] Chat interface with OpenAI
- [x] Graph visualization

### P1 (High Priority)
- [ ] Real MongoDB Atlas vector search integration
- [ ] Proper document chunking and embedding
- [ ] Tavily web search integration
- [ ] WebSocket for real-time updates

### P2 (Medium Priority)
- [ ] Team collaboration features
- [ ] API usage analytics
- [ ] Export chat history
- [ ] Custom agent configuration

### P3 (Nice to Have)
- [ ] Dark/Light mode toggle
- [ ] Multiple LLM provider support
- [ ] Agent templates marketplace
- [ ] Custom branding options

## Next Tasks
1. Add your OpenAI API key in Settings → OpenAI API Key
2. Upload documents to Knowledge Base for context
3. Test the Agent Studio chat with your knowledge base
4. Configure MongoDB Atlas URI for production use

## API Key Locations
- **OpenAI API Key**: Settings page → OpenAI API Key field
- **Backend .env**: `/app/backend/.env` → Add `OPENAI_API_KEY=your-key-here`
