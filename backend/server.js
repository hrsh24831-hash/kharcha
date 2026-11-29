import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pool from './src/config/db.js';
import healthRoutes from './src/routes/healthRoutes.js';
import authRoutes from './src/routes/authRoutes.js';
import expenseRoutes from './src/routes/expenseRoutes.js';
import approvalRoutes from './src/routes/approvalRoutes.js';
import reportRoutes from './src/routes/reportRoutes.js';
import testRoutes from './src/routes/testRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());

// Serve static files for temporary test pages
app.use(express.static('public'));

app.use('/health', healthRoutes);
app.use('/auth', authRoutes);
app.use('/expenses', expenseRoutes);
app.use('/approvals', approvalRoutes);
app.use('/reports', reportRoutes);
app.use('/test', testRoutes);

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    const result = await pool.query('SELECT NOW()');
    console.log('Database connected at: ' + result.rows[0].now);
    app.listen(PORT, function () {
      console.log('Server is running on port ' + PORT);
    });
  } catch (error) {
    console.log('Database connection failed: ' + error.message);
    process.exit(1);
  }
}

startServer();
