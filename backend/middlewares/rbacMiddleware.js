function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Akses ditolak (RBAC): Anda tidak memiliki hak akses untuk fitur ini.'
      });
    }
    next();
  };
}

function requireSelfOrAdmin(paramKey = 'userId') {
  return (req, res, next) => {
    const targetId = Number(req.params[paramKey] || req.body.user_id);
    if (req.user.role === 'admin' || req.user.id === targetId) {
      return next();
    }
    return res.status(403).json({
      error: 'Akses ditolak: Anda hanya dapat mengubah profil dan data milik Anda sendiri.'
    });
  };
}

module.exports = { requireRole, requireSelfOrAdmin };
