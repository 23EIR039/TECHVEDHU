const { Sequelize } = require('sequelize');
const path = require('path');

const env = process.env.NODE_ENV || 'development';

// Database configuration
const config = {
  development: {
    storage: path.join(__dirname, '../database.sqlite'),
    dialect: 'sqlite',
    logging: console.log,
  },
  test: {
    storage: ':memory:',
    dialect: 'sqlite',
    logging: false,
  },
  production: {
    storage: path.join(__dirname, '../database.sqlite'),
    dialect: 'sqlite',
    logging: false,
  },
};

const sequelize = new Sequelize({
  ...config[env],
  define: {
    timestamps: true,
    underscored: true,
  },
});

// Test the connection
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection has been established successfully.');
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
};

testConnection();

module.exports = {
  sequelize,
  Sequelize,
};
