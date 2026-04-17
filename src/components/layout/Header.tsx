import { useVoting } from '@/context/VotingContext';
import { Shield, Vote, LogOut, User, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useAdminRole } from '@/hooks/useAdminRole';

export function Header() {
  const { isAuthenticated, user, signOut } = useVoting();
  const { isAdmin } = useAdminRole();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <header className="w-full bg-gradient-primary text-primary-foreground py-4 px-6 shadow-md">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-foreground/20 rounded-lg flex items-center justify-center">
            <Vote className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">SecureVote</h1>
            <p className="text-xs text-primary-foreground/80">
              Blockchain-Secured E-Voting
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <Shield className="w-4 h-4" />
            <span className="font-medium hidden sm:inline">End-to-End Encrypted</span>
          </div>
          
          {isAuthenticated && user && (
            <div className="flex items-center gap-3 pl-4 border-l border-primary-foreground/20">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" />
                <span className="text-sm hidden sm:inline">{user.email}</span>
              </div>
              {isAdmin && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/admin')}
                  className="text-primary-foreground hover:bg-primary-foreground/10"
                >
                  <Settings className="w-4 h-4" />
                  <span className="hidden sm:inline ml-1">Admin</span>
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                className="text-primary-foreground hover:bg-primary-foreground/10"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
