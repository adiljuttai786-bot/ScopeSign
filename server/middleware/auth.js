const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'scopesign_dev_secret_key_change_in_prod';

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  // Allow demo mode header when running in preview without login wall, or verify JWT
  if (!token) {
    const demoRole = req.headers['x-demo-role'];
    if (demoRole === 'agency' || demoRole === 'client') {
      req.user = {
        id: demoRole === 'agency' ? 'USR-AGENCY-01' : 'USR-CLIENT-01',
        name: demoRole === 'agency' ? 'Muhammad Adil' : 'Client Reviewer',
        role: demoRole,
      };
      return next();
    }
    return res.status(401).json({ error: 'Authentication token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({
        error: `Forbidden: ${role} role required for this action`,
      });
    }
    next();
  };
}

module.exports = { authenticateToken, requireRole, JWT_SECRET };
