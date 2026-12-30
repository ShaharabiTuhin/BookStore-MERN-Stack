import express from 'express';
import mongoose from 'mongoose';
import { PORT, mongoDBURL } from './config.js';
import booksRoute from './routes/booksRoute.js';
import { Book } from './models/bookModel.js';
import cors from 'cors';

// Initialize express app first!
const app = express();

// Parse JSON body
app.use(express.json({ limit: '100kb' }));
app.use((req,res,next)=>{res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');res.setHeader('Referrer-Policy','no-referrer');next();});

// Middleware for handling CORS POLICY
// For development allow all origins so frontend can call the API.
// Change this to a more restrictive policy in production.
app.use(cors(process.env.CORS_ORIGIN ? { origin: process.env.CORS_ORIGIN.split(',') } : {}));

// Health check endpoint
app.get(['/api/health', '/health'], (request, response) => {
  response.status(200).json({ message: 'BookStore API is running', status: 'ok' });
});

// Ensure DB is connected before handling book requests (serverless-safe)
app.use('/books', async (request, response, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    response.status(500).json({ message: 'Database connection failed. Check MONGODB_URL env var.' });
  }
});

// Use books routes
app.use('/books', booksRoute);

// Start server after DB connection
let cachedDb = null;

const connectDB = async () => {
  if (cachedDb) {
    return cachedDb;
  }
  try {
    const connection = await mongoose.connect(mongoDBURL);
    cachedDb = connection;
    console.log('App connected to database');
    return connection;
  } catch (error) {
    console.log('DB connection error:', error);
    throw error;
  }
};

if (mongoDBURL) {
  connectDB().catch(() => {});
} else {
  console.log('MONGODB_URL env var is not set');
}

// For local development
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`App is listening to port: ${PORT}`);  });
}

// Export for Vercel serverless
export default app;
