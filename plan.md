# Chatbot Website Development Plan

## 1. Backend (Flask)

- **API Endpoints**:
  - `/chat`: Accepts user messages, returns agent responses.
  - `/history`: Returns chat history for a user/session.
  - `/celebrity`: Stores/retrieves celebrity data.
- **Agent Integration**: Move your agent code into a Python module/class that Flask can call.
- **Database Models**:
  - **User**: For user/session management.
  - **Message**: Stores each chat message (user/agent).
  - **Celebrity**: Stores structured celebrity info (name, age, images, description, etc.).
- **Persistence**: Use SQLAlchemy to interact with PostgreSQL.

## 2. Database (PostgreSQL)

- **Tables**:
  - `users` (id, username, etc.)
  - `messages` (id, user_id, content, role, timestamp)
  - `celebrities` (
    id,
    nickname,
    first_name,
    last_name,
    age,
    date_of_birth,
    description,
    images, -- array of URLs
    known_for, -- array of strings
    fictional_character, -- bool or str
    actor_name, -- str, nullable
    from_work, -- str, nullable
    instagram, -- str, nullable
    twitter, -- str, nullable
    facebook -- str, nullable
    )
- **Setup**: Use Alembic for migrations.

## 3. Frontend (React)

- **Chat UI**: Input box, message list, loading indicator.
- **Celebrity Info Display**: Show structured data (images, description, etc.).
- **API Calls**: Use `fetch` or `axios` to interact with Flask backend.

## 4. What You’re Missing

- **Flask app structure** (no Flask code yet).
- **Database models and connection** (no SQLAlchemy/PostgreSQL setup).
- **API endpoints** (no REST API defined).
- **Frontend code** (no React code).
- **Session/user management** (for chat history).
- **Storing results** (currently, agent only returns results, doesn’t store them).

## Next Steps

1. **Create Flask app**: Scaffold basic endpoints.
2. **Define SQLAlchemy models** for users, messages, celebrities.
3. **Integrate your agent** as a callable function in Flask.
4. **Set up PostgreSQL** and connect via SQLAlchemy.
5. **Build React frontend**: Chat UI, display results.
6. **Wire up API calls** between React and Flask.
7. **Add logic to store/retrieve chat and celebrity data**.
