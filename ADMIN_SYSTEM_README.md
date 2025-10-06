# Celebrity Chatbot Admin Management System

## Overview

The Celebrity Chatbot application now includes a complete admin management system that allows a single administrator to securely manage celebrity data directly from the web interface.

## Features

### Backend (Flask)

#### Authentication

- **Hardcoded Admin Credentials**: Single admin user with secure password hashing
  - Username: `admin`
  - Password: `supersecretpassword`
- **Session-based Authentication**: Uses Flask's built-in session management
- **Protected Routes**: Admin endpoints require valid session

#### API Endpoints

##### Public Endpoints

- `POST /api/celebrity` - Search for celebrities by name (replaces old chat endpoint)
- `GET /api/search?q=<query>` - Search celebrities in database
- `GET /api/celebrities/<id>` - Get specific celebrity
- `GET /api/health` - Health check
- `GET /` - API documentation

##### Admin Authentication

- `POST /api/login` - Admin login with username/password
- `POST /api/logout` - Admin logout (protected)
- `GET /api/check-auth` - Check current authentication status

##### Admin Protected Endpoints

- `GET /api/celebrities` - Get all celebrities (admin only)
- `PUT /api/celebrity/<id>` - Update celebrity data (admin only)
- `DELETE /api/celebrity/<id>` - Delete celebrity (admin only)

### Frontend (React)

#### User Interface

- **Unchanged Public Experience**: The main application remains identical for regular users
- **Discreet Admin Controls**: Admin login button in the corner, only visible when needed
- **Conditional UI**: Admin controls appear only when logged in

#### Admin Features

- **Login Modal**: Secure authentication form
- **Edit Modal**: Form to update celebrity information
- **In-place Controls**: Edit/Delete buttons on celebrity cards
- **Protected Actions**: Delete confirmation dialogs
- **Session Persistence**: Admin state maintained across page refreshes

## Security Features

1. **Password Hashing**: Admin password stored as secure hash using Werkzeug
2. **Session Management**: Server-side session tracking prevents client-side tampering
3. **Route Protection**: Decorator-based authentication for admin endpoints
4. **Error Handling**: Proper error messages without exposing sensitive information
5. **CORS Configuration**: Maintained for frontend-backend communication

## Usage Instructions

### For Regular Users

The application works exactly as before:

1. Search for celebrities using the main search bar
2. Browse celebrity information and images
3. View all celebrities from the database

### For Administrators

#### Login Process

1. Click the settings gear icon in the top-right corner
2. Enter admin credentials in the modal:
   - Username: `admin`
   - Password: `supersecretpassword`
3. Click "Login"

#### Admin Capabilities

1. **View All Celebrities**: The "Show All Celebrities" button uses the protected admin endpoint
2. **Edit Celebrity**: Click the blue edit icon on any celebrity card
   - Modify name, description, social media links, etc.
   - Changes are saved to the database
3. **Delete Celebrity**: Click the red trash icon on any celebrity card
   - Confirmation dialog prevents accidental deletions
   - Removes celebrity from database permanently
4. **Logout**: Click the "Logout" button to end admin session

## Technical Implementation

### Backend Architecture

```python
# Session-based authentication decorator
@require_admin
def protected_route():
    # Only accessible if session['is_admin'] is True
    pass

# Secure credential checking
if username == ADMIN_USERNAME and check_password_hash(ADMIN_PASSWORD_HASH, password):
    session['is_admin'] = True
```

### Frontend State Management

```javascript
// Admin Context provides authentication state
const AdminContext = createContext();

// Admin Provider manages login/logout and session checking
const AdminProvider = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(false);
  // Check authentication on app load
  // Provide login/logout methods
};
```

### Component Structure

- `AdminProvider` - Manages authentication state
- `AdminLoginModal` - Handles login form and validation
- `CelebrityEditModal` - Form for editing celebrity data
- `AdminButton` - Login/logout toggle button
- Conditional rendering throughout the app based on `isAdmin` state

## Development Notes

### Environment Setup

- Backend uses existing Flask configuration
- Frontend uses existing React/Vite setup
- No additional dependencies required

### Database Changes

- No schema changes required
- Uses existing Celebrity model
- Session data stored in Flask's built-in session management

### Security Considerations

- Change the hardcoded password in production
- Set a strong `SECRET_KEY` environment variable
- Consider adding rate limiting for login attempts
- Monitor admin actions via logging

## Testing the System

1. **Start Backend**:

   ```bash
   cd /mnt/e/dev/geeks-institute/openai_pj
   python app.py
   ```

2. **Start Frontend**:

   ```bash
   cd /mnt/e/dev/geeks-institute/openai_pj/frontend
   npm run dev
   ```

3. **Test Admin Login**:

   - Open http://localhost:3000
   - Click settings icon (⚙️) in top-right
   - Login with admin/supersecretpassword
   - Verify admin controls appear

4. **Test Admin Features**:
   - Click "Show All Celebrities" (uses protected endpoint)
   - Try editing a celebrity
   - Try deleting a celebrity (with confirmation)
   - Verify changes persist in database

## File Changes Made

### Backend Files Modified

- `/app/main.py` - Added admin authentication, protected routes, session management

### Frontend Files Modified

- `/frontend/src/App.jsx` - Added admin context, modals, and controls
- `/frontend/src/apiService.js` - Added admin API methods

### New Documentation

- `/ADMIN_SYSTEM_README.md` - This comprehensive guide

The admin system is now fully integrated and ready for use while maintaining the original application's simplicity and user experience for regular visitors.
