# Ask Me Anything API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Endpoints

### Authentication Routes

#### Register User
- **POST** `/auth/register`
- **Body:**
  ```json
  {
    "username": "string",
    "email": "string",
    "password": "string"
  }
  ```
- **Response:**
  ```json
  {
    "success": true,
    "token": "jwt_token",
    "user": {
      "id": "user_id",
      "username": "string",
      "email": "string"
    }
  }
  ```

#### Login User
- **POST** `/auth/login`
- **Body:**
  ```json
  {
    "email": "string",
    "password": "string"
  }
  ```

#### Get User Profile
- **GET** `/auth/profile`
- **Headers:** `Authorization: Bearer <token>`

### Question Routes

#### Get All Questions
- **GET** `/questions`
- **Query Parameters:**
  - `page` (optional): Page number
  - `limit` (optional): Items per page
  - `category` (optional): Filter by category
  - `search` (optional): Search term

#### Create Question
- **POST** `/questions`
- **Headers:** `Authorization: Bearer <token>`
- **Body:**
  ```json
  {
    "title": "string",
    "content": "string",
    "category": "string",
    "tags": ["string"]
  }
  ```

#### Get Single Question
- **GET** `/questions/:id`

#### Update Question
- **PUT** `/questions/:id`
- **Headers:** `Authorization: Bearer <token>`

#### Delete Question
- **DELETE** `/questions/:id`
- **Headers:** `Authorization: Bearer <token>`

### Answer Routes

#### Add Answer
- **POST** `/questions/:questionId/answers`
- **Headers:** `Authorization: Bearer <token>`
- **Body:**
  ```json
  {
    "content": "string"
  }
  ```

#### Update Answer
- **PUT** `/answers/:id`
- **Headers:** `Authorization: Bearer <token>`

#### Delete Answer
- **DELETE** `/answers/:id`
- **Headers:** `Authorization: Bearer <token>`

#### Vote on Answer
- **POST** `/answers/:id/vote`
- **Headers:** `Authorization: Bearer <token>`
- **Body:**
  ```json
  {
    "type": "upvote" | "downvote"
  }
  ```

### User Routes

#### Get User Profile
- **GET** `/users/:id`

#### Update User Profile
- **PUT** `/users/:id`
- **Headers:** `Authorization: Bearer <token>`

## Error Responses

All endpoints return errors in the following format:
```json
{
  "success": false,
  "error": "Error message"
}
```

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error