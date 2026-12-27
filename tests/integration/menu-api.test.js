const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const testHelpers = require('../testHelpers');

let mongoServer;
let app;
let io;
let server;
let adminToken;
let customerToken;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';

  // Close any existing connections before starting
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  // Delete require cache to allow fresh import with new environment
  delete require.cache[require.resolve('../../server/server')];
  delete require.cache[require.resolve('../../server/config/db')];

  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();

  // Set environment variable BEFORE requiring server
  process.env.MONGODB_URI = mongoUri;

  // Now import the server module which will use our memory database URI
  const serverModule = require('../../server/server');
  app = serverModule.app;
  io = serverModule.io;
  server = serverModule.server;
});

afterAll(async () => {
  // Close socket.io connections
  if (io) {
    io.close();
  }

  // Close HTTP server
  if (server) {
    await new Promise((resolve) => {
      server.close(resolve);
    });
  }

  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  // Clear database after each test
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany();
  }
});

describe('Menu API Integration Tests', () => {
  beforeEach(async () => {

    // Create admin user directly in database (can't set role via registration)
    const User = require('../../server/models/user');
    const bcrypt = require('bcryptjs');

    // Hash the password manually to match the User model's pre-save hook
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    const adminUser = await User.create({
      name: 'Admin User',
      email: testHelpers.randomEmail(), // Use random email to avoid conflicts
      password: hashedPassword,
      phone: testHelpers.randomPhone(), // Use random phone to avoid conflicts
      role: 'admin'
    });

    // Generate token for admin
    const jwt = require('jsonwebtoken');
    adminToken = jwt.sign({ id: adminUser._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

    // Create customer user
    const customerResponse = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Customer User',
        email: testHelpers.randomEmail(),
        password: 'password123',
        phone: testHelpers.randomPhone()
      });
    customerToken = customerResponse.body.data.token;
  });

  describe('GET /api/menu', () => {
    test('should get all menu items without authentication', async () => {
      const response = await request(app)
        .get('/api/menu')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    test('should return empty array when no items exist', async () => {
      const response = await request(app)
        .get('/api/menu')
        .expect(200);

      expect(response.body.data).toEqual([]);
    });

    test('should return only available items', async () => {
      // Create available and unavailable items
      await request(app)
        .post('/api/menu')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...testHelpers.mockMenuItem, available: true });

      await request(app)
        .post('/api/menu')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          ...testHelpers.mockMenuItem,
          name: 'Unavailable Item',
          available: false
        });

      const response = await request(app)
        .get('/api/menu')
        .expect(200);

      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].available).toBe(true);
    });

    test('should filter by category', async () => {
      await request(app)
        .post('/api/menu')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...testHelpers.mockMenuItem, category: 'starter' });

      await request(app)
        .post('/api/menu')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          ...testHelpers.mockMenuItem,
          name: 'Main Course Item',
          category: 'main'
        });

      const response = await request(app)
        .get('/api/menu?category=starter')
        .expect(200);

      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].category).toBe('starter');
    });

    test('should filter vegetarian items', async () => {
      await request(app)
        .post('/api/menu')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...testHelpers.mockMenuItem, vegetarian: true });

      await request(app)
        .post('/api/menu')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          ...testHelpers.mockMenuItem,
          name: 'Non-Veg Item',
          vegetarian: false
        });

      const response = await request(app)
        .get('/api/menu?vegetarian=true')
        .expect(200);

      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].vegetarian).toBe(true);
    });
  });

  describe('POST /api/menu', () => {
    test('should create menu item with admin token', async () => {
      const menuItem = {
        name: 'Chicken Tikka Masala',
        description: 'Tender chicken in rich tomato sauce',
        price: 12.99,
        category: 'main',
        imageUrl: 'https://example.com/tikka.jpg',
        spiceLevel: 'medium',
        vegetarian: false,
        available: true
      };

      const response = await request(app)
        .post('/api/menu')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(menuItem)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('name', menuItem.name);
      expect(response.body.data).toHaveProperty('_id');
    });

    test('should reject creation without authentication', async () => {
      const response = await request(app)
        .post('/api/menu')
        .send(testHelpers.mockMenuItem)
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    test('should reject creation with customer token', async () => {
      const response = await request(app)
        .post('/api/menu')
        .set('Authorization', `Bearer ${customerToken}`)
        .send(testHelpers.mockMenuItem)
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    test('should allow duplicate menu item names', async () => {
      // First item
      await request(app)
        .post('/api/menu')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(testHelpers.mockMenuItem)
        .expect(201);

      // Backend currently allows duplicate names
      const response = await request(app)
        .post('/api/menu')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(testHelpers.mockMenuItem)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('name', testHelpers.mockMenuItem.name);
    });

    test('should reject missing required fields', async () => {
      const incompleteItem = {
        name: 'Test Item'
        // Missing other required fields
      };

      const response = await request(app)
        .post('/api/menu')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(incompleteItem)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    test('should reject invalid price', async () => {
      const invalidItem = {
        ...testHelpers.mockMenuItem,
        price: -5.00
      };

      const response = await request(app)
        .post('/api/menu')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(invalidItem)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    test('should reject invalid category', async () => {
      const invalidItem = {
        ...testHelpers.mockMenuItem,
        category: 'invalid_category'
      };

      const response = await request(app)
        .post('/api/menu')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(invalidItem)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    test('should reject missing imageUrl', async () => {
      const invalidItem = {
        name: 'Test Item',
        description: 'Test description',
        price: 10.99,
        category: 'main'
        // Missing imageUrl
      };

      const response = await request(app)
        .post('/api/menu')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(invalidItem)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/menu/:id', () => {
    let menuItemId;

    beforeEach(async () => {
      const createResponse = await request(app)
        .post('/api/menu')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(testHelpers.mockMenuItem);
      
      menuItemId = createResponse.body.data._id;
    });

    test('should get menu item by ID', async () => {
      const response = await request(app)
        .get(`/api/menu/${menuItemId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(menuItemId);
    });

    test('should return 404 for non-existent ID', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .get(`/api/menu/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    test('should return 400 for invalid ID format', async () => {
      const response = await request(app)
        .get('/api/menu/invalid-id')
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/menu/:id', () => {
    let menuItemId;

    beforeEach(async () => {
      const createResponse = await request(app)
        .post('/api/menu')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(testHelpers.mockMenuItem);
      
      menuItemId = createResponse.body.data._id;
    });

    test('should update menu item with admin token', async () => {
      const updates = {
        price: 15.99,
        description: 'Updated description'
      };

      const response = await request(app)
        .put(`/api/menu/${menuItemId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updates)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.price).toBe(updates.price);
      expect(response.body.data.description).toBe(updates.description);
    });

    test('should reject update without authentication', async () => {
      const response = await request(app)
        .put(`/api/menu/${menuItemId}`)
        .send({ price: 15.99 })
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    test('should reject update with customer token', async () => {
      const response = await request(app)
        .put(`/api/menu/${menuItemId}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ price: 15.99 })
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    test('should return 404 for non-existent item', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .put(`/api/menu/${fakeId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ price: 15.99 })
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/menu/:id', () => {
    let menuItemId;

    beforeEach(async () => {
      const createResponse = await request(app)
        .post('/api/menu')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(testHelpers.mockMenuItem);
      
      menuItemId = createResponse.body.data._id;
    });

    test('should delete menu item with admin token', async () => {
      const response = await request(app)
        .delete(`/api/menu/${menuItemId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('deleted');
    });

    test('should reject deletion without authentication', async () => {
      const response = await request(app)
        .delete(`/api/menu/${menuItemId}`)
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    test('should reject deletion with customer token', async () => {
      const response = await request(app)
        .delete(`/api/menu/${menuItemId}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    test('should verify item is actually deleted', async () => {
      await request(app)
        .delete(`/api/menu/${menuItemId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      const response = await request(app)
        .get(`/api/menu/${menuItemId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });
});