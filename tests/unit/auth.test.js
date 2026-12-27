const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

describe('Authentication Unit Tests', () => {
  describe('JWT Token Generation', () => {
    test('should generate valid JWT token', () => {
      const payload = { id: '123', role: 'customer' };
      const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '30d' });
      
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.').length).toBe(3); // JWT has 3 parts
    });

    test('should verify valid JWT token', () => {
      const payload = { id: '123', role: 'customer' };
      const token = jwt.sign(payload, process.env.JWT_SECRET);
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      expect(decoded.id).toBe('123');
      expect(decoded.role).toBe('customer');
    });

    test('should reject invalid JWT token', () => {
      const invalidToken = 'invalid.token.here';
      
      expect(() => {
        jwt.verify(invalidToken, process.env.JWT_SECRET);
      }).toThrow();
    });

    test('should include expiration in token', () => {
      const payload = { id: '123' };
      const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      expect(decoded.exp).toBeDefined();
      expect(decoded.iat).toBeDefined();
      expect(decoded.exp).toBeGreaterThan(decoded.iat);
    });

    test('should reject expired token', (done) => {
      const payload = { id: '123' };
      const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1ms' });
      
      setTimeout(() => {
        expect(() => {
          jwt.verify(token, process.env.JWT_SECRET);
        }).toThrow();
        done();
      }, 100);
    });

    test('should handle different roles in token', () => {
      const roles = ['customer', 'admin', 'staff'];
      
      roles.forEach(role => {
        const payload = { id: '123', role };
        const token = jwt.sign(payload, process.env.JWT_SECRET);
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        expect(decoded.role).toBe(role);
      });
    });
  });

  describe('Password Hashing', () => {
    test('should hash password correctly', async () => {
      const password = 'testPassword123';
      const salt = await bcrypt.genSalt(10);
      const hashed = await bcrypt.hash(password, salt);
      
      expect(hashed).toBeDefined();
      expect(hashed).not.toBe(password);
      expect(hashed.length).toBeGreaterThan(20);
    });

    test('should verify correct password', async () => {
      const password = 'testPassword123';
      const salt = await bcrypt.genSalt(10);
      const hashed = await bcrypt.hash(password, salt);
      
      const isMatch = await bcrypt.compare(password, hashed);
      expect(isMatch).toBe(true);
    });

    test('should reject incorrect password', async () => {
      const password = 'testPassword123';
      const wrongPassword = 'wrongPassword456';
      const salt = await bcrypt.genSalt(10);
      const hashed = await bcrypt.hash(password, salt);
      
      const isMatch = await bcrypt.compare(wrongPassword, hashed);
      expect(isMatch).toBe(false);
    });

    test('should handle special characters in password', async () => {
      const password = 'P@ssw0rd!#$%^&*()';
      const salt = await bcrypt.genSalt(10);
      const hashed = await bcrypt.hash(password, salt);
      
      const isMatch = await bcrypt.compare(password, hashed);
      expect(isMatch).toBe(true);
    });

    test('should hash different passwords differently', async () => {
      const password1 = 'password123';
      const password2 = 'password456';
      const salt = await bcrypt.genSalt(10);
      
      const hashed1 = await bcrypt.hash(password1, salt);
      const hashed2 = await bcrypt.hash(password2, salt);
      
      expect(hashed1).not.toBe(hashed2);
    });

    test('should handle empty string password', async () => {
      const password = '';
      const salt = await bcrypt.genSalt(10);
      const hashed = await bcrypt.hash(password, salt);
      
      expect(hashed).toBeDefined();
      expect(hashed.length).toBeGreaterThan(0);
    });

    test('should handle very long password', async () => {
      const password = 'a'.repeat(1000);
      const salt = await bcrypt.genSalt(10);
      const hashed = await bcrypt.hash(password, salt);
      
      const isMatch = await bcrypt.compare(password, hashed);
      expect(isMatch).toBe(true);
    });
  });

  describe('Email Validation', () => {
    const validateEmail = (email) => {
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return re.test(email);
    };

    test('should validate correct email format', () => {
      const validEmails = [
        'test@example.com',
        'user.name@example.co.uk',
        'user+tag@example.com',
        'user123@test-domain.com'
      ];

      validEmails.forEach(email => {
        expect(validateEmail(email)).toBe(true);
      });
    });

    test('should reject invalid email format', () => {
      const invalidEmails = [
        'notanemail',
        '@example.com',
        'user@',
        'user @example.com',
        'user@example',
        ''
      ];

      invalidEmails.forEach(email => {
        expect(validateEmail(email)).toBe(false);
      });
    });
  });

  describe('Password Strength Validation', () => {
    const validatePassword = (password) => {
      return password.length >= 6;
    };

    test('should accept strong passwords', () => {
      const strongPasswords = [
        'password123',
        'MyP@ssw0rd!',
        'verylongpasswordwithmanycharacters'
      ];

      strongPasswords.forEach(password => {
        expect(validatePassword(password)).toBe(true);
      });
    });

    test('should reject weak passwords', () => {
      const weakPasswords = [
        '12345',
        'abc',
        'pass',
        ''
      ];

      weakPasswords.forEach(password => {
        expect(validatePassword(password)).toBe(false);
      });
    });
  });

  describe('User Role Validation', () => {
    const validRoles = ['customer', 'admin', 'staff'];

    const isValidRole = (role) => {
      return validRoles.includes(role);
    };

    test('should validate correct roles', () => {
      validRoles.forEach(role => {
        expect(isValidRole(role)).toBe(true);
      });
    });

    test('should reject invalid roles', () => {
      const invalidRoles = ['superadmin', 'moderator', 'guest', ''];

      invalidRoles.forEach(role => {
        expect(isValidRole(role)).toBe(false);
      });
    });
  });
});