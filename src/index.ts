import { Hono } from 'hono'

const app = new Hono()

// Error handler for JSON parse errors and other errors
app.onError((err, c) => {
  if (err instanceof SyntaxError) {
    return c.json({ error: 'Bad Request', message: 'Invalid JSON' }, 400)
  }
  return c.json({ error: 'Internal Server Error', message: err.message }, 500)
})

interface User {
  id: number
  name: string
  email: string
}

interface Post {
  id: number
  userId: number
  title: string
  body: string
}

// Health routes
app.get('/health', (c) => c.json({ status: 'ok', version: '0.1.0' }))
app.get('/health/ready', (c) => c.json({ status: 'ready', version: '0.1.0' }))

// User routes
app.get('/users', (c) => {
  const users: User[] = [
    { id: 1, name: 'Alice', email: 'alice@example.com' },
    { id: 2, name: 'Bob', email: 'bob@example.com' },
  ]
  return c.json(users)
})

app.get('/users/:id', (c) => {
  const id = parseInt(c.req.param('id'))
  if (Number.isNaN(id)) {
    return c.json({ error: 'Bad Request', message: 'Invalid user ID' }, 400)
  }
  return c.json({ id, name: 'Sample User', email: 'user@example.com' })
})

app.post('/users', async (c) => {
  const body = await c.req.json<User>()
  return c.json({ ...body, id: 1 }, 201)
})

app.put('/users/:id', async (c) => {
  const id = parseInt(c.req.param('id'))
  if (Number.isNaN(id)) {
    return c.json({ error: 'Bad Request', message: 'Invalid user ID' }, 400)
  }
  const body = await c.req.json<User>()
  return c.json({ ...body, id })
})

app.delete('/users/:id', (c) => {
  const id = parseInt(c.req.param('id'))
  if (Number.isNaN(id)) {
    return c.json({ error: 'Bad Request', message: 'Invalid user ID' }, 400)
  }
  return c.body(null, 204)
})

app.get('/users/:userId/posts', (c) => {
  const userId = parseInt(c.req.param('userId'))
  if (Number.isNaN(userId)) {
    return c.json({ error: 'Bad Request', message: 'Invalid user ID' }, 400)
  }
  return c.json([{ id: 1, userId, title: 'User Post', body: 'Content' }])
})

// Post routes
app.get('/posts', (c) => {
  const posts: Post[] = [
    { id: 1, userId: 1, title: 'First Post', body: 'Hello world' },
    { id: 2, userId: 1, title: 'Second Post', body: 'Another post' },
  ]
  return c.json(posts)
})

app.get('/posts/:id', (c) => {
  const id = parseInt(c.req.param('id'))
  if (Number.isNaN(id)) {
    return c.json({ error: 'Bad Request', message: 'Invalid post ID' }, 400)
  }
  return c.json({ id, userId: 1, title: 'Sample Post', body: 'Post body' })
})

app.post('/posts', async (c) => {
  const body = await c.req.json<Post>()
  return c.json({ ...body, id: 1 }, 201)
})

// Export app for testing
export { app }

export default {
  port: 8080,
  fetch: app.fetch,
}
