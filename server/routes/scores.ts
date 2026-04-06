import { Router, Request, Response } from 'express';
import { getDb, queryOne, queryAll, run } from '../db';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.post('/', requireAuth, async (req: Request, res: Response): Promise<void> => {
  const { score, outcome } = req.body;

  if (typeof score !== 'number') {
    res.status(400).json({ error: 'score must be a number' });
    return;
  }
  if (!['win', 'loss', 'tie'].includes(outcome)) {
    res.status(400).json({ error: 'outcome must be win, loss, or tie' });
    return;
  }

  const db = await getDb();
  const id = run(
    db,
    'INSERT INTO game_scores (user_id, score, outcome) VALUES (?, ?, ?)',
    [req.user!.userId, score, outcome]
  );

  const row = queryOne<{ id: number; score: number; outcome: string; played_at: number }>(
    db,
    'SELECT id, score, outcome, played_at FROM game_scores WHERE id = ?',
    [id]
  );

  res.status(201).json(row);
});

router.get('/', requireAuth, async (req: Request, res: Response): Promise<void> => {
  const db = await getDb();
  const scores = queryAll<{ id: number; score: number; outcome: string; played_at: number }>(
    db,
    'SELECT id, score, outcome, played_at FROM game_scores WHERE user_id = ? ORDER BY played_at DESC LIMIT 50',
    [req.user!.userId]
  );

  res.status(200).json({ scores });
});

export default router;
