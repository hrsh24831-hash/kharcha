import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pool from './src/config/db.js';
import healthRoutes from './src/routes/healthRoutes.js';
import authRoutes from './src/routes/authRoutes.js';
import expenseRoutes from './src/routes/expenseRoutes.js';
import approvalRoutes from './src/routes/approvalRoutes.js';
import reportRoutes from './src/routes/reportRoutes.js';
import categoryRoutes from './src/routes/categoryRoutes.js';
import adminRoutes from './src/routes/adminRoutes.js';
import testRoutes from './src/routes/testRoutes.js';
import { notFoundHandler, errorHandler } from './src/middleware/errorHandler.js';

const app = express();

// 1. Security Headers
app.use(helmet());

// 2. CORS - Only allow requests from our frontend client URL
const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
app.use(cors({
  origin: clientUrl,
  credentials: true
}));

// 3. Body parsers
app.use(express.json());

// 4. Static files (for temporary test upload page)
app.use(express.static('public'));

// 5. Application Routes
app.use('/health', healthRoutes);
app.use('/auth', authRoutes);
app.use('/expenses', expenseRoutes);
app.use('/approvals', approvalRoutes);
app.use('/reports', reportRoutes);
app.use('/categories', categoryRoutes);
app.use('/admin', adminRoutes);
app.use('/test', testRoutes);

// 6. 404 Not Found Handler (runs when no route matched)
app.use(notFoundHandler);

// 7. Global 4-parameter Error Handling Middleware (must be registered last!)
app.use(errorHandler);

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
