require('dotenv').config();
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set to at least 32 characters');
}
const app = require('./app');
const { pool } = require('./config/database');
const port = Number(process.env.PORT || 5000);
const server = app.listen(port, () => console.log(`Sweety API listening on port ${port}`));
async function shutdown() {
  server.close(async () => { await pool.end(); process.exit(0); });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
