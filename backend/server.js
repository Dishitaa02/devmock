require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const endpointRoutes = require('./routes/endpointRoutes');
const mockRoutes = require('./routes/mockRoutes');

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'DevMock API is running' });
});

// Authenticated CRUD API used by the React dashboard to manage endpoints.
app.use('/api/endpoints', endpointRoutes);

// Public dynamic mock server — the "live URL" developers hit from their
// own frontend projects to fetch the fake JSON they configured.
// e.g. http://localhost:5000/mock/<userId>/api/users
app.use('/mock', mockRoutes);

// Catch-all 404 for anything else.
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`DevMock server running on port ${PORT}`);
});
