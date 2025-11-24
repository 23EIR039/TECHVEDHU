const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Post = sequelize.define('Post', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    trim: true,
    validate: {
      notEmpty: { msg: 'Title cannot be empty' },
      len: {
        args: [3, 255],
        msg: 'Title must be between 3 and 255 characters long'
      }
    }
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Content cannot be empty' },
      len: {
        args: [10],
        msg: 'Content must be at least 10 characters long'
      }
    }
  },
  excerpt: {
    type: DataTypes.TEXT,
    allowNull: true, // Will be auto-generated if not provided
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  }
}, {
  tableName: 'posts',
  timestamps: true,
  hooks: {
    beforeCreate: (post) => {
      if (!post.excerpt && post.content) {
        post.excerpt = post.content.substring(0, 200) + '...';
      }
    },
    beforeUpdate: (post) => {
      if (post.changed('content') && !post.changed('excerpt')) {
        post.excerpt = post.content.substring(0, 200) + '...';
      }
    },
  },
});

// Instance method to get URL
Post.prototype.getUrl = function() {
  return `/posts/${this.id}`;
};

// Define associations
Post.associate = (models) => {
  Post.belongsTo(models.User, {
    foreignKey: 'userId',
    as: 'author',
    onDelete: 'CASCADE'
  });
};

module.exports = Post;
