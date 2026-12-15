# API examples

Register:
```http
POST /api/auth/register
Content-Type: application/json

{ "name": "Demo User", "email": "demo@example.com", "password": "secret123" }
```

Create task (send Bearer token):
```http
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{ "title": "Prepare presentation", "category": "Work", "priority": "High", "status": "Pending", "description": "Prepare slides" }
```

Filter tasks:
```http
GET /api/tasks?search=report&status=Pending&priority=High&sort=deadline
Authorization: Bearer <token>
```

Generate mock AI plan:
```http
POST /api/ai/generate-plan
Authorization: Bearer <token>
Content-Type: application/json

{ "title": "Prepare presentation" }
```
