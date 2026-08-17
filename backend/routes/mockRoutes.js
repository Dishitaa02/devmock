const express = require('express');
const router = express.Router();
const Endpoint = require('../models/Endpoint');

// Same normalization used when endpoints are created, so a request for
// "/api/users/" matches a stored "/api/users".
const normalizePath = (path) => {
  if (!path) return '/';
  let p = path.trim();
  if (!p.startsWith('/')) p = `/${p}`;
  p = p.replace(/\/{2,}/g, '/');
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  return p;
};

// THE CORE FEATURE:
// A dynamic wildcard route. Any HTTP method, any path shape, e.g.
//   GET  /mock/<userId>/api/users
//   POST /mock/<userId>/api/users/123
// The part after the userId is treated as the "endpointPath" that was
// stored in Mongo when the developer created the mock. In Express 4
// (path-to-regexp v0.1.x), a bare "*" after the named param captures
// everything remaining in req.params[0] as a single string.
router.all('/:userId/*', async (req, res) => {
  try {
    const { userId } = req.params;
    const wildcard = req.params[0] || '';
    const requestedPath = normalizePath(`/${wildcard}`);

    const endpoint = await Endpoint.findOne({
      userId,
      endpointPath: requestedPath,
      method: req.method,
    });

    if (!endpoint) {
      return res.status(404).json({
        error: 'Mock endpoint not found',
        message: `No ${req.method} mock registered for "${requestedPath}" under this user.`,
      });
    }

    return res.status(endpoint.statusCode || 200).json(endpoint.jsonPayload);
  } catch (error) {
    res.status(500).json({ message: 'Failed to serve mock response', error: error.message });
  }
});

module.exports = router;
