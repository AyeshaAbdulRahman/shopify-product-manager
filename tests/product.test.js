/**
 * tests/product.test.js
 * -----------------------------------------------------------------------
 * Integration tests for /api/products/* using Jest + Supertest. Covers
 * authentication requirements, role-based authorization, validation,
 * and the full CRUD + search/filter/pagination surface.
 * -----------------------------------------------------------------------
 */

require('./setup');
const request = require('supertest');
const app = require('../app');

let adminToken;
let userToken;
let createdProductId;

beforeAll(async () => {
  await app.dbReady;

  const adminSignup = await request(app).post('/api/auth/signup').send({
    name: 'Product Admin',
    email: 'product-admin@example.com',
    password: 'Password123',
    role: 'admin',
  });
  adminToken = adminSignup.body.data.token;

  const userSignup = await request(app).post('/api/auth/signup').send({
    name: 'Product User',
    email: 'product-user@example.com',
    password: 'Password123',
    role: 'user',
  });
  userToken = userSignup.body.data.token;
});

describe('Authentication / authorization guards', () => {
  it('rejects product creation with no token (401)', async () => {
    const res = await request(app).post('/api/products').send({ title: 'X', price: 1, quantity: 1 });
    expect(res.statusCode).toBe(401);
  });

  it('rejects product creation from a non-admin user (403)', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ title: 'X', price: 1, quantity: 1 });
    expect(res.statusCode).toBe(403);
  });

  it('allows a regular user to list products (200)', async () => {
    const res = await request(app).get('/api/products').set('Authorization', `Bearer ${userToken}`);
    expect(res.statusCode).toBe(200);
  });
});

describe('POST /api/products (create)', () => {
  it('creates a product as admin (201)', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Test Sneakers',
        description: 'Comfortable running shoes.',
        price: 79.99,
        quantity: 50,
        vendor: 'RunFast',
        category: 'Footwear',
        status: 'active',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.product.title).toBe('Test Sneakers');
    createdProductId = res.body.data.product.id;
  });

  it('rejects a negative price (400)', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Bad Product', price: -10, quantity: 5 });

    expect(res.statusCode).toBe(400);
    expect(res.body.errors.some((e) => e.field === 'price')).toBe(true);
  });

  it('rejects a negative quantity (400)', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Bad Product', price: 10, quantity: -5 });

    expect(res.statusCode).toBe(400);
    expect(res.body.errors.some((e) => e.field === 'quantity')).toBe(true);
  });

  it('rejects a missing title (400)', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ price: 10, quantity: 5 });

    expect(res.statusCode).toBe(400);
    expect(res.body.errors.some((e) => e.field === 'title')).toBe(true);
  });
});

describe('GET /api/products/:id (read single)', () => {
  it('fetches the created product (200)', async () => {
    const res = await request(app)
      .get(`/api/products/${createdProductId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.product.id).toBe(createdProductId);
  });

  it('returns 404 for a non-existent product', async () => {
    const res = await request(app)
      .get('/api/products/does-not-exist')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(404);
  });
});

describe('GET /api/products (list, filter, sort, paginate)', () => {
  beforeAll(async () => {
    // Seed a few more products to exercise filtering/sorting/pagination.
    const extras = [
      { title: 'Alpha Mug', price: 9.99, quantity: 10, status: 'draft', category: 'Home' },
      { title: 'Beta Mug', price: 14.99, quantity: 5, status: 'active', category: 'Home' },
      { title: 'Gamma Mug', price: 4.99, quantity: 0, status: 'archived', category: 'Home' },
    ];
    for (const product of extras) {
      await request(app).post('/api/products').set('Authorization', `Bearer ${adminToken}`).send(product);
    }
  });

  it('lists products with default pagination', async () => {
    const res = await request(app).get('/api/products').set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data.products)).toBe(true);
    expect(res.body.data.pagination).toHaveProperty('totalItems');
  });

  it('filters by status', async () => {
    const res = await request(app)
      .get('/api/products?status=draft')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    res.body.data.products.forEach((p) => expect(p.status).toBe('draft'));
  });

  it('filters by category', async () => {
    const res = await request(app)
      .get('/api/products?category=Home')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    res.body.data.products.forEach((p) => expect(p.category).toBe('Home'));
  });

  it('sorts by price ascending', async () => {
    const res = await request(app)
      .get('/api/products?category=Home&sortBy=price&order=asc')
      .set('Authorization', `Bearer ${adminToken}`);

    const prices = res.body.data.products.map((p) => p.price);
    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sorted);
  });

  it('respects pagination limit', async () => {
    const res = await request(app)
      .get('/api/products?limit=2&page=1')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.body.data.products.length).toBeLessThanOrEqual(2);
    expect(res.body.data.pagination.pageSize).toBe(2);
  });
});

describe('GET /api/products/search', () => {
  it('finds products matching a search term', async () => {
    const res = await request(app)
      .get('/api/products/search?search=Mug')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.products.length).toBeGreaterThan(0);
    res.body.data.products.forEach((p) => expect(p.title.toLowerCase()).toContain('mug'));
  });

  it('returns 400 when no search term is provided', async () => {
    const res = await request(app).get('/api/products/search').set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(400);
  });
});

describe('PUT /api/products/:id (update)', () => {
  it('updates a product as admin (200)', async () => {
    const res = await request(app)
      .put(`/api/products/${createdProductId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ price: 89.99, status: 'archived' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.product.price).toBe(89.99);
    expect(res.body.data.product.status).toBe('archived');
  });

  it('rejects update from a non-admin user (403)', async () => {
    const res = await request(app)
      .put(`/api/products/${createdProductId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ price: 1 });

    expect(res.statusCode).toBe(403);
  });

  it('returns 404 when updating a non-existent product', async () => {
    const res = await request(app)
      .put('/api/products/does-not-exist')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ price: 10 });

    expect(res.statusCode).toBe(404);
  });
});

describe('DELETE /api/products/:id (delete)', () => {
  it('rejects delete from a non-admin user (403)', async () => {
    const res = await request(app)
      .delete(`/api/products/${createdProductId}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(403);
  });

  it('deletes a product as admin (200)', async () => {
    const res = await request(app)
      .delete(`/api/products/${createdProductId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
  });

  it('returns 404 when the product no longer exists', async () => {
    const res = await request(app)
      .delete(`/api/products/${createdProductId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(404);
  });
});
