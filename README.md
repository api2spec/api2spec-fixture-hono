# api2spec-fixture-hono

A Hono API fixture for testing api2spec.

## Requirements

- [Bun](https://bun.sh/) runtime

## Installation

```bash
bun install
```

## Development

Run the development server with hot reloading:

```bash
bun run dev
```

The server will start on port 8080.

## Production

```bash
bun run start
```

## API Endpoints

### Health

- `GET /health` - Health check
- `GET /health/ready` - Readiness check

### Users

- `GET /users` - List all users
- `GET /users/:id` - Get user by ID
- `POST /users` - Create a new user
- `PUT /users/:id` - Update a user
- `DELETE /users/:id` - Delete a user
- `GET /users/:userId/posts` - Get posts by user

### Posts

- `GET /posts` - List all posts
- `GET /posts/:id` - Get post by ID
- `POST /posts` - Create a new post
