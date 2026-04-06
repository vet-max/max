import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb, queryOne, run } from '../db';
import { JWT_SECRET } from '../middleware/auth';

const router = Router();

router.post('/signup', async (req: Request, res: Response): Promise<void> => {
  const { username, password } = req.body;

  if (!username || !password) {
    res.status(400).json({ error: 'Username and password are required' });
    return;
  }
  if (!/^[a-zA-Z0-9]{3,20}$/.test(username)) {
    res.status(400).json({ error: 'Username must be 3–20 alphanumeric characters' });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters' });
    return;
  }

  const db = await getDb();

  const existing = queryOne(db, 'SELECT id FROM users WHERE username = ?', [username]);
  if (existing) {
    res.status(400).json({ error: 'Username already taken' });
    return;
  }

  const hash = await bcrypt.hash(password, 10);
  const userId = run(db, 'INSERT INTO users (username, password) VALUES (?, ?)', [username, hash]);

  const token = jwt.sign({ userId, username }, JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ token, user: { id: userId, username } });
});

router.post('/signin', async (req: Request, res: Response): Promise<void> => {
  const { username, password } = req.body;

  if (!username || !password) {
    res.status(400).json({ error: 'Username and password are required' });
    return;
  }

  const db = await getDb();

  const user = queryOne<{ id: number; username: string; password: string }>(
    db,
    'SELECT id, username, password FROM users WHERE username = ?',
    [username]
  );

  if (!user) {
    res.status(401).json({ error: 'Invalid username or password' });
    return;
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    res.status(401).json({ error: 'Invalid username or password' });
    return;
  }

  const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
  res.status(200).json({ token, user: { id: user.id, username: user.username } });
});

export default router;
