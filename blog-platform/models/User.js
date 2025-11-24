const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  username: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: {
      args: true,
      msg: 'Username already in use!'
    },
    trim: true,
    validate: {
      notEmpty: { msg: 'Username is required' },
      len: {
        args: [3, 30],
        msg: 'Username must be between 3 and 30 characters long'
      },
      is: {
        args: /^[a-zA-Z0-9_]+$/,
        msg: 'Username can only contain letters, numbers, and underscores'
      }
    },
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: {
      args: true,
      msg: 'Email already in use!'
    },
    validate: {
      isEmail: { msg: 'Please provide a valid email address' },
      notEmpty: { msg: 'Email is required' }
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Password is required' },
      len: {
        args: [8],
        msg: 'Password must be at least 8 characters long'
      }
    }
  },
  isAdmin: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  lastLogin: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  resetPasswordToken: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  resetPasswordExpires: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  emailVerificationToken: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  isEmailVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  }
}, {
  tableName: 'users',
  timestamps: true,
  hooks: {
    beforeCreate: async (user) => {
      if (user.password) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
      // Convert username to lowercase
      if (user.username) {
        user.username = user.username.toLowerCase();
      }
      // Generate email verification token
      if (!user.emailVerificationToken) {
        user.emailVerificationToken = crypto.randomBytes(20).toString('hex');
      }
    },
    beforeUpdate: async (user) => {
      if (user.changed('password') && user.password) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
      // Convert username to lowercase if it's being updated
      if (user.changed('username') && user.username) {
        user.username = user.username.toLowerCase();
      }
    }
  },
  defaultScope: {
    attributes: { 
      exclude: [
        'password', 
        'resetPasswordToken', 
        'resetPasswordExpires', 
        'emailVerificationToken'
      ] 
    },
  },
  scopes: {
    withSensitiveData: {
      attributes: { 
        include: [
          'password', 
          'resetPasswordToken', 
          'resetPasswordExpires', 
          'emailVerificationToken'
        ] 
      }
    }
  }
});

// Instance Methods
User.prototype.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

User.prototype.generatePasswordReset = function() {
  this.resetPasswordToken = crypto.randomBytes(20).toString('hex');
  this.resetPasswordExpires = Date.now() + 3600000; // 1 hour
  return this.resetPasswordToken;
};

// Class Methods
User.findByCredentials = async function(email, password) {
  const user = await this.scope('withSensitiveData').findOne({ 
    where: { email } 
  });

  if (!user || !user.isActive) {
    throw new Error('Invalid login credentials');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new Error('Invalid login credentials');
  }

  // Update last login
  user.lastLogin = new Date();
  await user.save();

  return user;
};

// Associations
User.associate = function(models) {
  User.hasMany(models.Post, {
    foreignKey: 'userId',
    as: 'posts',
    onDelete: 'CASCADE',
  });
};

// Instance method to get public profile
User.prototype.toJSON = function() {
  const values = Object.assign({}, this.get());
  delete values.password;
  delete values.resetPasswordToken;
  delete values.resetPasswordExpires;
  delete values.emailVerificationToken;
  return values;
};
// At the end of models/User.js, you should have ONLY:
module.exports = User;