const express = require('express');
const router = express.Router();
const Endpoint = require('../models/Endpoint');
const verifyFirebaseToken = require('../middleware/authMiddleware');

// All routes in this file require a logged-in user.
router.use(verifyFirebaseToken);

// Normalize a path the same way for storage and lookup:
// - ensure exactly one leading slash
// - strip any trailing slash
// - collapse duplicate slashes
const normalizePath = (path) => {
  if (!path) return '/';
  let p = path.trim();
  if (!p.startsWith('/')) p = `/${p}`;
  p = p.replace(/\/{2,}/g, '/');
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  return p;
};

// GET /api/endpoints - list all endpoints belonging to the logged-in user
router.get('/', async (req, res) => {
  try {
    const endpoints = await Endpoint.find({ userId: req.user.uid }).sort({ createdAt: -1 });
    res.json(endpoints);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch endpoints', error: error.message });
  }
});

// POST /api/endpoints - create a new mock endpoint
router.post('/', async (req, res) => {
  try {
    const { endpointPath, jsonPayload, method, statusCode } = req.body;

    if (!endpointPath || jsonPayload === undefined) {
      return res.status(400).json({ message: 'endpointPath and jsonPayload are required' });
    }

    // jsonPayload may arrive as a raw string from the textarea; parse it
    // so it's stored as real JSON, not an escaped string.
    let parsedPayload = jsonPayload;
    if (typeof jsonPayload === 'string') {
      try {
        parsedPayload = JSON.parse(jsonPayload);
      } catch (e) {
        return res.status(400).json({ message: 'jsonPayload must be valid JSON' });
      }
    }

    const endpoint = await Endpoint.create({
      userId: req.user.uid,
      endpointPath: normalizePath(endpointPath),
      jsonPayload: parsedPayload,
      method: method || 'GET',
      statusCode: statusCode || 200,
    });

    res.status(201).json(endpoint);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'You already have an endpoint with this path and method' });
    }
    res.status(500).json({ message: 'Failed to create endpoint', error: error.message });
  }
});

// PUT /api/endpoints/:id - update an existing endpoint (owner only)
router.put('/:id', async (req, res) => {
  try {
    const { endpointPath, jsonPayload, method, statusCode } = req.body;

    const endpoint = await Endpoint.findOne({ _id: req.params.id, userId: req.user.uid });
    if (!endpoint) {
      return res.status(404).json({ message: 'Endpoint not found' });
    }

    if (endpointPath) endpoint.endpointPath = normalizePath(endpointPath);
    if (method) endpoint.method = method;
    if (statusCode) endpoint.statusCode = statusCode;
    if (jsonPayload !== undefined) {
      let parsedPayload = jsonPayload;
      if (typeof jsonPayload === 'string') {
        try {
          parsedPayload = JSON.parse(jsonPayload);
        } catch (e) {
          return res.status(400).json({ message: 'jsonPayload must be valid JSON' });
        }
      }
      endpoint.jsonPayload = parsedPayload;
    }

    await endpoint.save();
    res.json(endpoint);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update endpoint', error: error.message });
  }
});

// DELETE /api/endpoints/:id - delete an endpoint (owner only)
router.delete('/:id', async (req, res) => {
  try {
    const endpoint = await Endpoint.findOneAndDelete({ _id: req.params.id, userId: req.user.uid });
    if (!endpoint) {
      return res.status(404).json({ message: 'Endpoint not found' });
    }
    res.json({ message: 'Endpoint deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete endpoint', error: error.message });
  }
});

module.exports = router;
