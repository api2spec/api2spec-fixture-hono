import { describe, it, expect } from 'vitest'
import { app } from './index.js'

describe('Health API', () => {
  describe('GET /health', () => {
    it('should return health status with ok', async () => {
      const response = await app.request('/health')

      expect(response.status).toBe(200)
      const body = await response.json()
      expect(body.status).toBe('ok')
      expect(body.version).toBe('0.1.0')
    })
  })

  describe('GET /health/ready', () => {
    it('should return readiness status', async () => {
      const response = await app.request('/health/ready')

      expect(response.status).toBe(200)
      const body = await response.json()
      expect(body.status).toBe('ready')
      expect(body.version).toBe('0.1.0')
    })
  })
})

describe('Users API', () => {
  describe('GET /users', () => {
    it('should return list of users', async () => {
      const response = await app.request('/users')

      expect(response.status).toBe(200)
      const body = await response.json()
      expect(Array.isArray(body)).toBe(true)
      expect(body).toHaveLength(2)
      expect(body[0]).toHaveProperty('id')
      expect(body[0]).toHaveProperty('name')
      expect(body[0]).toHaveProperty('email')
    })

    it('should return users with correct data structure', async () => {
      const response = await app.request('/users')

      expect(response.status).toBe(200)
      const body = await response.json()
      expect(body[0]).toEqual({
        id: 1,
        name: 'Alice',
        email: 'alice@example.com',
      })
      expect(body[1]).toEqual({
        id: 2,
        name: 'Bob',
        email: 'bob@example.com',
      })
    })
  })

  describe('GET /users/:id', () => {
    it('should return a user by id', async () => {
      const response = await app.request('/users/1')

      expect(response.status).toBe(200)
      const body = await response.json()
      expect(body.id).toBe(1)
      expect(body.name).toBe('Sample User')
      expect(body.email).toBe('user@example.com')
    })

    it('should return user with parsed numeric id', async () => {
      const response = await app.request('/users/42')

      expect(response.status).toBe(200)
      const body = await response.json()
      expect(body.id).toBe(42)
    })
  })

  describe('POST /users', () => {
    it('should create a new user and return 201', async () => {
      const newUser = {
        name: 'Charlie',
        email: 'charlie@example.com',
      }

      const response = await app.request('/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      })

      expect(response.status).toBe(201)
      const body = await response.json()
      expect(body.id).toBe(1)
      expect(body.name).toBe('Charlie')
      expect(body.email).toBe('charlie@example.com')
    })

    it('should return created user with assigned id', async () => {
      const newUser = {
        name: 'Diana',
        email: 'diana@example.com',
      }

      const response = await app.request('/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      })

      expect(response.status).toBe(201)
      const body = await response.json()
      expect(body).toMatchObject({
        id: 1,
        name: 'Diana',
        email: 'diana@example.com',
      })
    })

    it('should handle request with all user fields', async () => {
      const newUser = {
        id: 999, // This should be overridden by the server
        name: 'Eve',
        email: 'eve@example.com',
      }

      const response = await app.request('/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      })

      expect(response.status).toBe(201)
      const body = await response.json()
      expect(body.id).toBe(1) // Server assigns id
    })
  })

  describe('PUT /users/:id', () => {
    it('should update a user completely', async () => {
      const updatedUser = {
        name: 'Updated Alice',
        email: 'updated.alice@example.com',
      }

      const response = await app.request('/users/1', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedUser),
      })

      expect(response.status).toBe(200)
      const body = await response.json()
      expect(body.id).toBe(1)
      expect(body.name).toBe('Updated Alice')
      expect(body.email).toBe('updated.alice@example.com')
    })

    it('should preserve the path id in response', async () => {
      const updatedUser = {
        id: 999, // This should be overridden by path param
        name: 'Frank',
        email: 'frank@example.com',
      }

      const response = await app.request('/users/5', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedUser),
      })

      expect(response.status).toBe(200)
      const body = await response.json()
      expect(body.id).toBe(5) // Should use path param id
    })
  })

  describe('DELETE /users/:id', () => {
    it('should delete a user and return 204', async () => {
      const response = await app.request('/users/1', {
        method: 'DELETE',
      })

      expect(response.status).toBe(204)
    })

    it('should return empty body on successful delete', async () => {
      const response = await app.request('/users/42', {
        method: 'DELETE',
      })

      expect(response.status).toBe(204)
      const text = await response.text()
      expect(text).toBe('')
    })
  })

  describe('GET /users/:userId/posts', () => {
    it('should return posts for a user', async () => {
      const response = await app.request('/users/1/posts')

      expect(response.status).toBe(200)
      const body = await response.json()
      expect(Array.isArray(body)).toBe(true)
      expect(body).toHaveLength(1)
    })

    it('should return posts with correct userId', async () => {
      const response = await app.request('/users/5/posts')

      expect(response.status).toBe(200)
      const body = await response.json()
      expect(body[0].userId).toBe(5)
      expect(body[0]).toHaveProperty('id')
      expect(body[0]).toHaveProperty('title')
      expect(body[0]).toHaveProperty('body')
    })

    it('should include post content', async () => {
      const response = await app.request('/users/1/posts')

      expect(response.status).toBe(200)
      const body = await response.json()
      expect(body[0]).toEqual({
        id: 1,
        userId: 1,
        title: 'User Post',
        body: 'Content',
      })
    })
  })
})

describe('Posts API', () => {
  describe('GET /posts', () => {
    it('should return list of posts', async () => {
      const response = await app.request('/posts')

      expect(response.status).toBe(200)
      const body = await response.json()
      expect(Array.isArray(body)).toBe(true)
      expect(body).toHaveLength(2)
    })

    it('should return posts with correct data structure', async () => {
      const response = await app.request('/posts')

      expect(response.status).toBe(200)
      const body = await response.json()
      expect(body[0]).toHaveProperty('id')
      expect(body[0]).toHaveProperty('userId')
      expect(body[0]).toHaveProperty('title')
      expect(body[0]).toHaveProperty('body')
    })

    it('should return correct post content', async () => {
      const response = await app.request('/posts')

      expect(response.status).toBe(200)
      const body = await response.json()
      expect(body[0]).toEqual({
        id: 1,
        userId: 1,
        title: 'First Post',
        body: 'Hello world',
      })
      expect(body[1]).toEqual({
        id: 2,
        userId: 1,
        title: 'Second Post',
        body: 'Another post',
      })
    })
  })

  describe('GET /posts/:id', () => {
    it('should return a post by id', async () => {
      const response = await app.request('/posts/1')

      expect(response.status).toBe(200)
      const body = await response.json()
      expect(body.id).toBe(1)
      expect(body.title).toBe('Sample Post')
      expect(body.body).toBe('Post body')
    })

    it('should parse numeric id from path', async () => {
      const response = await app.request('/posts/99')

      expect(response.status).toBe(200)
      const body = await response.json()
      expect(body.id).toBe(99)
      expect(body.userId).toBe(1)
    })

    it('should return post with all fields', async () => {
      const response = await app.request('/posts/42')

      expect(response.status).toBe(200)
      const body = await response.json()
      expect(body).toEqual({
        id: 42,
        userId: 1,
        title: 'Sample Post',
        body: 'Post body',
      })
    })
  })

  describe('POST /posts', () => {
    it('should create a new post and return 201', async () => {
      const newPost = {
        userId: 1,
        title: 'New Post',
        body: 'New post content',
      }

      const response = await app.request('/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPost),
      })

      expect(response.status).toBe(201)
      const body = await response.json()
      expect(body.id).toBe(1)
      expect(body.title).toBe('New Post')
      expect(body.body).toBe('New post content')
    })

    it('should return created post with assigned id', async () => {
      const newPost = {
        userId: 2,
        title: 'Another New Post',
        body: 'More content',
      }

      const response = await app.request('/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPost),
      })

      expect(response.status).toBe(201)
      const body = await response.json()
      expect(body).toMatchObject({
        id: 1,
        userId: 2,
        title: 'Another New Post',
        body: 'More content',
      })
    })

    it('should handle post with all fields', async () => {
      const newPost = {
        id: 999, // Should be overridden
        userId: 3,
        title: 'Full Post',
        body: 'Full content',
      }

      const response = await app.request('/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPost),
      })

      expect(response.status).toBe(201)
      const body = await response.json()
      expect(body.id).toBe(1) // Server assigns id
    })
  })
})

describe('Error Handling', () => {
  describe('400 Bad Request', () => {
    it('should return 400 for invalid JSON in POST /users', async () => {
      const response = await app.request('/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: 'invalid json{',
      })

      expect(response.status).toBe(400)
    })

    it('should return 400 for invalid JSON in PUT /users/:id', async () => {
      const response = await app.request('/users/1', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: '{not valid}',
      })

      expect(response.status).toBe(400)
    })

    it('should return 400 for invalid JSON in POST /posts', async () => {
      const response = await app.request('/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{"incomplete":',
      })

      expect(response.status).toBe(400)
    })

    it('should return 400 for invalid user ID in GET /users/:id', async () => {
      const response = await app.request('/users/abc')

      expect(response.status).toBe(400)
      const body = await response.json()
      expect(body.error).toBe('Bad Request')
      expect(body.message).toBe('Invalid user ID')
    })

    it('should return 400 for invalid user ID in PUT /users/:id', async () => {
      const response = await app.request('/users/invalid', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Test', email: 'test@example.com' }),
      })

      expect(response.status).toBe(400)
      const body = await response.json()
      expect(body.error).toBe('Bad Request')
      expect(body.message).toBe('Invalid user ID')
    })

    it('should return 400 for invalid user ID in DELETE /users/:id', async () => {
      const response = await app.request('/users/not-a-number', {
        method: 'DELETE',
      })

      expect(response.status).toBe(400)
      const body = await response.json()
      expect(body.error).toBe('Bad Request')
      expect(body.message).toBe('Invalid user ID')
    })

    it('should return 400 for invalid user ID in GET /users/:userId/posts', async () => {
      const response = await app.request('/users/xyz/posts')

      expect(response.status).toBe(400)
      const body = await response.json()
      expect(body.error).toBe('Bad Request')
      expect(body.message).toBe('Invalid user ID')
    })

    it('should return 400 for invalid post ID in GET /posts/:id', async () => {
      const response = await app.request('/posts/not-valid')

      expect(response.status).toBe(400)
      const body = await response.json()
      expect(body.error).toBe('Bad Request')
      expect(body.message).toBe('Invalid post ID')
    })
  })

  describe('404 Not Found', () => {
    it('should return 404 for unknown GET routes', async () => {
      const response = await app.request('/unknown-route')

      expect(response.status).toBe(404)
    })

    it('should return 404 for unknown POST routes', async () => {
      const response = await app.request('/unknown-route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })

      expect(response.status).toBe(404)
    })

    it('should return 404 for unknown PUT routes', async () => {
      const response = await app.request('/unknown-route', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })

      expect(response.status).toBe(404)
    })

    it('should return 404 for unknown DELETE routes', async () => {
      const response = await app.request('/unknown-route', {
        method: 'DELETE',
      })

      expect(response.status).toBe(404)
    })

    it('should return 404 for deeply nested unknown routes', async () => {
      const response = await app.request('/api/v1/unknown/nested/route')

      expect(response.status).toBe(404)
    })

    it('should return 404 for unknown sub-resource routes', async () => {
      const response = await app.request('/users/1/unknown')

      expect(response.status).toBe(404)
    })
  })
})
