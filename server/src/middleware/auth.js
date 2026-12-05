const jwt = require('jsonwebtoken');
const User = require('../models/User');

function getJwtSecret() {
  if (process.env.JWT_SECRET) {
    if (process.env.NODE_ENV === 'production' && process.env.JWT_SECRET.length < 32) {
      throw new Error('JWT_SECRET must be at least 32 characters in production.');
    }
    return process.env.JWT_SECRET;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be configured in production.');
  }
  return 'kefiru-local-development-secret';
}

function createToken(user) {
  return jwt.sign({ role: user.role }, getJwtSecret(), {
    subject: user.id,
    expiresIn: '7d'
  });
}

async function requireAuth(req, res, next) {
  const authorization = req.get('authorization');
  if (!authorization || !authorization.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Debes iniciar sesión.' });
  }

  try {
    const payload = jwt.verify(authorization.slice(7), getJwtSecret());
    const user = await User.findById(payload.sub).select('_id role name email');
    if (!user) {
      return res.status(401).json({ message: 'La sesión ya no es válida.' });
    }
    req.user = user;
    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ message: 'La sesión no es válida o expiró.' });
    }
    return next(error);
  }
}

function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Esta acción requiere permisos de administrador.' });
  }
  return next();
}

module.exports = { createToken, requireAdmin, requireAuth };
