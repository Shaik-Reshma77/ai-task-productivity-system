# Architecture Notes

## Request flow
1. User submits a form in React.
2. Axios sends an HTTP request to the Express API.
3. The auth middleware verifies the JWT for protected routes.
4. Controllers validate input and call Mongoose models.
5. MongoDB stores user and task documents.
6. JSON responses update the React state and dashboard.

## Collections
### users
- `_id`: MongoDB ObjectId
- `name`: string
- `email`: unique lowercase string
- `password`: bcrypt hash

### tasks
- `_id`: MongoDB ObjectId
- `user`: reference to users._id
- `title`, `description`, `category`
- `priority`: Low | Medium | High
- `status`: Pending | In Progress | Completed
- `deadline`: date or null
- `steps`: string array

## AI decision
The mock service returns a predictable description and five generic action steps from the entered title. It is isolated behind `/api/ai/generate-plan`, so a real AI provider can replace the service later without redesigning the UI.
