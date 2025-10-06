# Simple Chatbot Website Plan

## Backend (Flask)

- **API Endpoints**:
  - `/chat`: Accepts a user prompt, returns agent response.
  - `/celebrity`: Stores/retrieves celebrity info.
- **Agent Integration**: Agent code as a callable function.
- **Database Models**:
  - **Celebrity**: Stores structured celebrity info (name, age, images, description, etc.).
- **Persistence**: Use SQLAlchemy with PostgreSQL.

## Database (PostgreSQL)

- **Table**:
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

## Frontend (React)

- **Chat UI**: Input box, message display.
- **Celebrity Info Display**: Show structured data (images, description, etc.).
- **API Calls**: Use `fetch` or `axios` to interact with Flask backend.

## Notes

- No chat history.
- No user/session management.
- Anyone can use the website.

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
