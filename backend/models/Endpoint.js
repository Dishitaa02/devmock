const mongoose = require('mongoose');

const endpointSchema = new mongoose.Schema(
  {
    // Firebase UID of the developer who owns this mock endpoint.
    userId: {
      type: String,
      required: true,
      index: true,
    },
    // The route the developer wants to mock, e.g. "/api/users".
    // Normalized to always start with a single leading slash and no
    // trailing slash, so lookups are consistent.
    endpointPath: {
      type: String,
      required: true,
      trim: true,
    },
    // HTTP method this mock responds to. Kept simple per spec, defaults
    // to GET, but supported so the platform can mock more than reads.
    method: {
      type: String,
      enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
      default: 'GET',
    },
    // The status code the mock server will respond with.
    statusCode: {
      type: Number,
      default: 200,
    },
    // Raw JSON response body, stored as a native document so it can be
    // returned directly as a real JSON API response.
    jsonPayload: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  { timestamps: true }
);

// A user cannot register the same method+path combination twice.
endpointSchema.index({ userId: 1, endpointPath: 1, method: 1 }, { unique: true });

module.exports = mongoose.model('Endpoint', endpointSchema);
