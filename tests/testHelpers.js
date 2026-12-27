const testHelpers = {
  randomEmail: () => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `test${timestamp}${random}@example.com`;
  },

  randomPhone: () => {
    const areaCode = '077';
    const subscriber = Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
    return `${areaCode}${subscriber}`;
  },

  mockMenuItem: {
    name: 'Test Menu Item',
    description: 'A delicious test dish',
    price: 10.99,
    category: 'main',
    imageUrl: 'https://example.com/image.jpg',
    vegetarian: false,
    spiceLevel: 'medium',
    available: true
  }
};

module.exports = testHelpers;
