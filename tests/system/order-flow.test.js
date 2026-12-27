const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const testHelpers = require('../testHelpers');

let mongoServer;
let app;
let io;
let server;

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

describe('System Tests - Complete User Workflows', () => {
  test('System Test 1: Complete customer order journey', async () => {
    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test Customer',
        email: testHelpers.randomEmail(),
        password: 'password123',
        phone: testHelpers.randomPhone()
      })
      .expect(201);

    expect(registerResponse.body.success).toBe(true);
    const customerToken = registerResponse.body.data.token;

    // Browse menu (unauthenticated - public access)
    const menuResponse = await request(app)
      .get('/api/menu')
      .expect(200);

    expect(Array.isArray(menuResponse.body.data)).toBe(true);

    // Login
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: registerResponse.body.data.user.email,
        password: 'password123'
      })
      .expect(200);

    expect(loginResponse.body.success).toBe(true);

    // Get profile
    const profileResponse = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${customerToken}`)
      .expect(200);

    expect(profileResponse.body.data.email).toBe(registerResponse.body.data.user.email);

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

    const adminToken = jwt.sign({ id: adminUser._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

    const menuItemResponse = await request(app)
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
      })
      .expect(201);

    const menuItemId = menuItemResponse.body.data._id;

    // Place order
    const orderResponse = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [{ menuItem: menuItemId, quantity: 2 }],
        totalAmount: 25.98,
        orderType: 'delivery',
        paymentMethod: 'cash',
        deliveryAddress: {
          street: '123 Test Street',
          city: 'Plymouth',
          postcode: 'PL1 1AA'
        }
      })
      .expect(201);

    expect(orderResponse.body.success).toBe(true);
    expect(orderResponse.body.data).toHaveProperty('orderNumber');
    const orderId = orderResponse.body.data._id;

    // View my orders
    const myOrdersResponse = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .expect(200);

    expect(myOrdersResponse.body.data.length).toBe(1);
    expect(myOrdersResponse.body.data[0]._id).toBe(orderId);

    // Cancel order
    const cancelResponse = await request(app)
      .put(`/api/orders/${orderId}/cancel`)
      .set('Authorization', `Bearer ${customerToken}`)
      .expect(200);

    expect(cancelResponse.body.data.status).toBe('cancelled');
  });

  test('System Test 2: Admin manages orders workflow', async () => {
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

    const adminToken = jwt.sign({ id: adminUser._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

    // Create menu items
    const menuItem1 = await request(app)
      .post('/api/menu')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Chicken Tikka',
        description: 'Grilled chicken',
        price: 10.99,
        category: 'main',
        imageUrl: 'https://example.com/tikka.jpg',
        spiceLevel: 'medium',
        vegetarian: false,
        available: true
      })
      .expect(201);

    const menuItem2 = await request(app)
      .post('/api/menu')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Paneer Tikka',
        description: 'Grilled paneer',
        price: 9.99,
        category: 'main',
        imageUrl: 'https://example.com/paneer.jpg',
        spiceLevel: 'mild',
        vegetarian: true,
        available: true
      })
      .expect(201);

    // Customer places order
    const customerResponse = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Customer',
        email: testHelpers.randomEmail(),
        password: 'password123',
        phone: testHelpers.randomPhone()
      });
    const customerToken = customerResponse.body.data.token;

    const orderResponse = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [
          { menuItem: menuItem1.body.data._id, quantity: 1 },
          { menuItem: menuItem2.body.data._id, quantity: 1 }
        ],
        totalAmount: 20.98,
        orderType: 'delivery',
        paymentMethod: 'cash',
        deliveryAddress: {
          street: '123 Test Street',
          city: 'Plymouth',
          postcode: 'PL1 1AA'
        }
      })
      .expect(201);

    const orderId = orderResponse.body.data._id;

    // Admin views all orders
    const allOrdersResponse = await request(app)
      .get('/api/orders/all')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(allOrdersResponse.body.data.length).toBeGreaterThan(0);

    // Admin updates order status
    const statuses = ['confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered'];

    for (const status of statuses) {
      const updateResponse = await request(app)
        .put(`/api/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status })
        .expect(200);

      expect(updateResponse.body.data.status).toBe(status);
    }

    // Verify final status
    const finalOrderResponse = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .expect(200);

    expect(finalOrderResponse.body.data[0].status).toBe('delivered');
  });

  test('System Test 3: Multiple customers concurrent orders', async () => {
    // Create admin and menu item
    const User = require('../../server/models/user');
    const bcrypt = require('bcryptjs');
    const jwt = require('jsonwebtoken');

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    const adminUser = await User.create({
      name: 'Admin',
      email: testHelpers.randomEmail(),
      password: hashedPassword,
      phone: testHelpers.randomPhone(),
      role: 'admin'
    });

    const adminToken = jwt.sign({ id: adminUser._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

    const menuItemResponse = await request(app)
      .post('/api/menu')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Butter Chicken',
        description: 'Creamy curry',
        price: 11.99,
        category: 'main',
        imageUrl: 'https://example.com/butter.jpg',
        spiceLevel: 'mild',
        vegetarian: false,
        available: true
      });
    const menuItemId = menuItemResponse.body.data._id;

    // Create 3 customers
    const customers = [];
    for (let i = 0; i < 3; i++) {
      const customerResponse = await request(app)
        .post('/api/auth/register')
        .send({
          name: `Customer ${i + 1}`,
          email: testHelpers.randomEmail(),
          password: 'password123',
          phone: testHelpers.randomPhone()
        });
      customers.push({
        token: customerResponse.body.data.token,
        id: customerResponse.body.data.user._id
      });
    }

    // Each customer places an order
    for (const customer of customers) {
      await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customer.token}`)
        .send({
          items: [{ menuItem: menuItemId, quantity: 1 }],
          totalAmount: 11.99,
          orderType: 'delivery',
          paymentMethod: 'cash',
          deliveryAddress: {
            street: '123 Test Street',
            city: 'Plymouth',
            postcode: 'PL1 1AA'
          }
        })
        .expect(201);
    }

    // Admin sees all 3 orders
    const allOrdersResponse = await request(app)
      .get('/api/orders/all')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(allOrdersResponse.body.data.length).toBeGreaterThanOrEqual(3);

    // Each customer only sees their own order
    for (const customer of customers) {
      const myOrdersResponse = await request(app)
        .get('/api/orders')
        .set('Authorization', `Bearer ${customer.token}`)
        .expect(200);

      expect(myOrdersResponse.body.data.length).toBe(1);
    }
  });
});