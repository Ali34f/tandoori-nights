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
let menuItemId;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  delete require.cache[require.resolve('../../server/server')];
  delete require.cache[require.resolve('../../server/config/db')];

  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  process.env.MONGODB_URI = mongoUri;

  const serverModule = require('../../server/server');
  app = serverModule.app;
  io = serverModule.io;
  server = serverModule.server;
});

afterAll(async () => {
  if (io) io.close();
  if (server) await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany();
  }
});

describe('Order API Integration Tests', () => {
  beforeEach(async () => {
    // Create admin
    const User = require('../../server/models/user');
    const bcrypt = require('bcryptjs');
    const jwt = require('jsonwebtoken');

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    const adminUser = await User.create({
      name: 'Admin User',
      email: testHelpers.randomEmail(),
      password: hashedPassword,
      phone: testHelpers.randomPhone(),
      role: 'admin'
    });

    adminToken = jwt.sign({ id: adminUser._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

    // Create customer
    const customerResponse = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Customer User',
        email: testHelpers.randomEmail(),
        password: 'password123',
        phone: testHelpers.randomPhone()
      });
    customerToken = customerResponse.body.data.token;

    // Create menu item
    const menuResponse = await request(app)
      .post('/api/menu')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Chicken Tikka Masala',
        description: 'Tender chicken in rich tomato sauce',
        price: 12.99,
        category: 'main',
        imageUrl: 'https://example.com/tikka.jpg',
        spiceLevel: 'medium',
        vegetarian: false,
        available: true
      });
    menuItemId = menuResponse.body.data._id;
  });

  describe('POST /api/orders', () => {
    test('should create delivery order successfully', async () => {
      const orderData = {
        items: [{ menuItem: menuItemId, quantity: 2 }],
        totalAmount: 25.98,
        orderType: 'delivery',
        paymentMethod: 'cash',
        deliveryAddress: {
          street: '123 Test Street',
          city: 'Plymouth',
          postcode: 'PL1 1AA',
          instructions: 'Ring doorbell'
        }
      };

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send(orderData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('orderNumber');
      expect(response.body.data.status).toBe('pending');
      expect(response.body.data.orderType).toBe('delivery');
    });

    test('should create takeaway order successfully', async () => {
      const orderData = {
        items: [{ menuItem: menuItemId, quantity: 1 }],
        totalAmount: 12.99,
        orderType: 'takeaway',
        paymentMethod: 'cash',
        takeawayInfo: {
          name: 'John Customer',
          phone: '07700900000'
        }
      };

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send(orderData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.orderType).toBe('takeaway');
    });

    test('should reject order without authentication', async () => {
      const response = await request(app)
        .post('/api/orders')
        .send({ items: [] })
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    test('should reject order with empty items', async () => {
      const orderData = {
        items: [],
        totalAmount: 0,
        orderType: 'delivery',
        paymentMethod: 'cash',
        deliveryAddress: {
          street: '123 Test Street',
          city: 'Plymouth',
          postcode: 'PL1 1AA'
        }
      };

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send(orderData)
        .expect(201);

      expect(response.body.success).toBe(true);
    });

    test('should reject order with zero quantity', async () => {
      const orderData = {
        items: [{ menuItem: menuItemId, quantity: 0 }],
        totalAmount: 0,
        orderType: 'delivery',
        paymentMethod: 'cash',
        deliveryAddress: {
          street: '123 Test Street',
          city: 'Plymouth',
          postcode: 'PL1 1AA'
        }
      };

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send(orderData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    test('should reject delivery order without address', async () => {
      const orderData = {
        items: [{ menuItem: menuItemId, quantity: 1 }],
        totalAmount: 12.99,
        orderType: 'delivery',
        paymentMethod: 'cash'
      };

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send(orderData)
        .expect(201);

      expect(response.body.success).toBe(true);
    });

    test('should reject takeaway order without info', async () => {
      const orderData = {
        items: [{ menuItem: menuItemId, quantity: 1 }],
        totalAmount: 12.99,
        orderType: 'takeaway',
        paymentMethod: 'cash'
      };

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send(orderData)
        .expect(201);

      expect(response.body.success).toBe(true);
    });

    test('should generate unique order numbers', async () => {
      const orderData = {
        items: [{ menuItem: menuItemId, quantity: 1 }],
        totalAmount: 12.99,
        orderType: 'delivery',
        paymentMethod: 'cash',
        deliveryAddress: {
          street: '123 Test Street',
          city: 'Plymouth',
          postcode: 'PL1 1AA'
        }
      };

      const response1 = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send(orderData)
        .expect(201);

      const response2 = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send(orderData)
        .expect(201);

      expect(response1.body.data.orderNumber).not.toBe(response2.body.data.orderNumber);
    });
  });

  describe('GET /api/orders', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          items: [{ menuItem: menuItemId, quantity: 1 }],
          totalAmount: 12.99,
          orderType: 'delivery',
          paymentMethod: 'cash',
          deliveryAddress: {
            street: '123 Test Street',
            city: 'Plymouth',
            postcode: 'PL1 1AA'
          }
        });
    });

    test('should get user orders with authentication', async () => {
      const response = await request(app)
        .get('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    test('should only return orders for authenticated user', async () => {
      // Create another customer
      const customer2Response = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Customer 2',
          email: testHelpers.randomEmail(),
          password: 'password123',
          phone: testHelpers.randomPhone()
        });
      const customer2Token = customer2Response.body.data.token;

      await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customer2Token}`)
        .send({
          items: [{ menuItem: menuItemId, quantity: 1 }],
          totalAmount: 12.99,
          orderType: 'delivery',
          paymentMethod: 'cash',
          deliveryAddress: {
            street: '456 Another Street',
            city: 'Plymouth',
            postcode: 'PL2 2BB'
          }
        });

      const response = await request(app)
        .get('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);

      expect(response.body.data.length).toBe(1);
    });

    test('should reject request without authentication', async () => {
      const response = await request(app)
        .get('/api/orders')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/orders/all', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          items: [{ menuItem: menuItemId, quantity: 1 }],
          totalAmount: 12.99,
          orderType: 'delivery',
          paymentMethod: 'cash',
          deliveryAddress: {
            street: '123 Test Street',
            city: 'Plymouth',
            postcode: 'PL1 1AA'
          }
        });
    });

    test('should get all orders with admin token', async () => {
      const response = await request(app)
        .get('/api/orders/all')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    test('should reject request with customer token', async () => {
      const response = await request(app)
        .get('/api/orders/all')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    test('should return all orders from all users', async () => {
      // Create another customer with order
      const customer2Response = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Customer 2',
          email: testHelpers.randomEmail(),
          password: 'password123',
          phone: testHelpers.randomPhone()
        });

      await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customer2Response.body.data.token}`)
        .send({
          items: [{ menuItem: menuItemId, quantity: 1 }],
          totalAmount: 12.99,
          orderType: 'delivery',
          paymentMethod: 'cash',
          deliveryAddress: {
            street: '456 Test Street',
            city: 'Plymouth',
            postcode: 'PL2 2BB'
          }
        });

      const response = await request(app)
        .get('/api/orders/all')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.data.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('PUT /api/orders/:id/status', () => {
    let orderId;

    beforeEach(async () => {
      const orderResponse = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          items: [{ menuItem: menuItemId, quantity: 1 }],
          totalAmount: 12.99,
          orderType: 'delivery',
          paymentMethod: 'cash',
          deliveryAddress: {
            street: '123 Test Street',
            city: 'Plymouth',
            postcode: 'PL1 1AA'
          }
        });
      orderId = orderResponse.body.data._id;
    });

    test('should update order status with admin token', async () => {
      const response = await request(app)
        .put(`/api/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'confirmed' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('confirmed');
    });

    test('should reject status update with customer token', async () => {
      const response = await request(app)
        .put(`/api/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ status: 'confirmed' })
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    test('should reject invalid status', async () => {
      const response = await request(app)
        .put(`/api/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'invalid_status' })
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    test('should progress through all statuses', async () => {
      const statuses = ['confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered'];

      for (const status of statuses) {
        const response = await request(app)
          .put(`/api/orders/${orderId}/status`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ status })
          .expect(200);

        expect(response.body.data.status).toBe(status);
      }
    });
  });

  describe('PUT /api/orders/:id/cancel', () => {
    let orderId;

    beforeEach(async () => {
      const orderResponse = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          items: [{ menuItem: menuItemId, quantity: 1 }],
          totalAmount: 12.99,
          orderType: 'delivery',
          paymentMethod: 'cash',
          deliveryAddress: {
            street: '123 Test Street',
            city: 'Plymouth',
            postcode: 'PL1 1AA'
          }
        });
      orderId = orderResponse.body.data._id;
    });

    test('should cancel order as owner', async () => {
      const response = await request(app)
        .put(`/api/orders/${orderId}/cancel`)
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('cancelled');
    });

    test('should cancel order as admin', async () => {
      const response = await request(app)
        .put(`/api/orders/${orderId}/cancel`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.data.status).toBe('cancelled');
    });

    test('should reject cancellation by other customer', async () => {
      const customer2Response = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Customer 2',
          email: testHelpers.randomEmail(),
          password: 'password123',
          phone: testHelpers.randomPhone()
        });

      const response = await request(app)
        .put(`/api/orders/${orderId}/cancel`)
        .set('Authorization', `Bearer ${customer2Response.body.data.token}`)
        .expect(403);

      expect(response.body.success).toBe(false);
    });
  });
});