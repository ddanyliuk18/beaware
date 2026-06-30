import express from 'express';
import cors from 'cors';
import authRoutes      from './routes/auth.routes';
import workspaceRoutes from './routes/workspace.routes';
import moodRoutes      from './routes/mood.routes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/auth',       authRoutes);
app.use('/api/workspaces', workspaceRoutes);
app.use('/api/moods',      moodRoutes);

app.use((_req, res) => res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } }));
app.use(errorHandler);

export default app;
