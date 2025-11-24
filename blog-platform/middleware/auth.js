// Middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.userId) {
    // Add user info to the request object for convenience
    req.user = {
      id: req.session.userId,
      isAdmin: req.session.isAdmin || false
    };
    return next();
  }
  res.status(401).json({ 
    message: 'Unauthorized: Please log in to access this resource' 
  });
};

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
  if (req.session && req.session.isAdmin) {
    return next();
  }
  res.status(403).json({ 
    message: 'Forbidden: Admin privileges required' 
  });
};

// Middleware to check if user is the owner of the resource
const isOwner = (model) => {
  return async (req, res, next) => {
    try {
      const resource = await model.findByPk(req.params.id);
      
      if (!resource) {
        return res.status(404).json({ message: 'Resource not found' });
      }
      
      // If user is admin, they can modify any resource
      if (req.session.isAdmin) {
        return next();
      }
      
      // Check if the resource belongs to the user
      if (resource.userId !== req.session.userId) {
        return res.status(403).json({ 
          message: 'Forbidden: You do not have permission to access this resource' 
        });
      }
      
      next();
    } catch (error) {
      console.error('Authorization error:', error);
      res.status(500).json({ 
        message: 'Error authorizing request',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  };
};

module.exports = {
  isAuthenticated,
  isAdmin,
  isOwner
};
