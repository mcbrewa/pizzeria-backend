import 'dotenv/config';
import app from './app';
import { connectDB } from './config/db';

connectDB();

const PORT = process.env.PORT ?? 5001;

const server = app.listen(PORT, () => {
  console.log(`Pizzeria backend running in ${process.env.NODE_ENV} mode on http://localhost:${PORT}`);
});

process.on('unhandledRejection', (err: Error) => {
  console.log('UNHANDLED REJECTION — shutting down...');
  console.log(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});
