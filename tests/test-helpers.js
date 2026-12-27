const randomEmail = () => `test${Date.now()}@example.com`;
const randomPhone = () => `07${Math.floor(100000000 + Math.random() * 900000000)}`;

module.exports = {
  randomEmail,
  randomPhone,
};