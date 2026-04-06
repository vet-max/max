import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { getScores, type ScoreEntry } from '@/lib/api';

interface ScoreHistoryProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const outcomeBadge: Record<string, string> = {
  win: 'bg-green-100 text-green-800 border-green-300',
  loss: 'bg-red-100 text-red-800 border-red-300',
  tie: 'bg-yellow-100 text-yellow-800 border-yellow-300',
};

export default function ScoreHistory({ open, onOpenChange }: ScoreHistoryProps) {
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError('');
    getScores()
      .then(data => setScores(data))
      .catch(() => setError('Failed to load scores'))
      .finally(() => setLoading(false));
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-amber-900">Your Score History</DialogTitle>
        </DialogHeader>

        {loading && (
          <div className="space-y-2 pt-2">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-10 w-full" />)}
          </div>
        )}

        {error && <p className="text-sm text-amber-600 pt-2">{error}</p>}

        {!loading && !error && scores.length === 0 && (
          <p className="text-center text-amber-600 py-6">No games played yet — go find some treasure!</p>
        )}

        {!loading && !error && scores.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">#</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Outcome</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scores.map((s, i) => (
                <TableRow key={s.id}>
                  <TableCell className="text-amber-700">{i + 1}</TableCell>
                  <TableCell className={s.score >= 0 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                    {s.score >= 0 ? '+' : ''}${s.score}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={outcomeBadge[s.outcome]}>
                      {s.outcome.charAt(0).toUpperCase() + s.outcome.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-amber-700 text-sm">
                    {new Date(s.played_at * 1000).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </DialogContent>
    </Dialog>
  );
}
