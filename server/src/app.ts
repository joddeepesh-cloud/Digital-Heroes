import express from 'express';
import cors from 'cors';
import auditRoutes from './routes/audit.routes';

const app = express();

app.use(cors());
app.use(express.json());

// Routes mount
app.use('/api', auditRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', timestamp: new Date().toISOString() });
});

app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route Not Found' });
});

export default app;
