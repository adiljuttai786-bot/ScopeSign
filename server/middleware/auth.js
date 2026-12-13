const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'scopesign_dev_secret_key_change_in_prod';

// Strict: requires a valid Bearer JWT
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Please sign in to continue.' });

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(403).json({ error: 'Session expired. Please sign in again.' });
  }
}

// Optional: attaches req.user if a valid token is present, otherwise continues as a guest
function optionalAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (token) {
    try {
      req.user = jwt.verify(token, JWT_SECRET);
    } catch {}
  }
  next();
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ error: `Forbidden: ${role} role required for this action` });
    }
    next();
  };
}

module.exports = { authenticateToken, optionalAuth, requireRole, JWT_SECRET };
