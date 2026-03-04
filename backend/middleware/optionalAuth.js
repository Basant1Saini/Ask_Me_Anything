const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Like auth middleware, but does NOT reject if no token is provided.
// Sets req.user if a valid token exists, otherwise req.user stays undefined.
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (user) {
        req.user = user;
      }
    }
  } catch (error) {
    // Token invalid — just continue without user context
  }

  next();
};

module.exports = optionalAuth;
