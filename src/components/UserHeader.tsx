import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';

interface UserHeaderProps {
  onShowHistory: () => void;
  onShowAuth: () => void;
}

export default function UserHeader({ onShowHistory, onShowAuth }: UserHeaderProps) {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <div className="w-full flex items-center justify-end gap-2 mb-4">
      {isAuthenticated ? (
        <>
          <span className="text-amber-800 text-sm mr-2">Welcome, <strong>{user!.username}</strong></span>
          <Button variant="ghost" size="sm" onClick={onShowHistory} className="text-amber-700 hover:text-amber-900">
            Score History
          </Button>
          <Button variant="outline" size="sm" onClick={logout} className="border-amber-400 text-amber-800 hover:bg-amber-100">
            Sign Out
          </Button>
        </>
      ) : (
        <>
          <span className="text-amber-600 text-sm">Playing as Guest</span>
          <Button variant="outline" size="sm" onClick={onShowAuth} className="border-amber-400 text-amber-800 hover:bg-amber-100">
            Sign In / Sign Up
          </Button>
        </>
      )}
    </div>
  );
}
