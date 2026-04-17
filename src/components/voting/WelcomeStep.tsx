import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useVoting } from '@/context/VotingContext';
import { Shield, Lock, Database, Fingerprint, Vote, AlertTriangle, LogIn } from 'lucide-react';

export function WelcomeStep() {
  const { setCurrentStep, addSecurityLog, isAuthenticated } = useVoting();
  const navigate = useNavigate();

  const handleStart = () => {
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }
    
    addSecurityLog({
      action: 'Voting Session Started',
      status: 'success',
      details: 'User initiated secure voting session.',
    });
    setCurrentStep('aadhaar');
  };

  const features = [
    {
      icon: Database,
      title: 'Government Database Verification',
      description: 'Direct verification against Aadhaar & Electoral Roll databases',
    },
    {
      icon: Fingerprint,
      title: 'Multi-Modal Biometric Auth',
      description: 'Live face recognition with anti-spoofing detection',
    },
    {
      icon: Lock,
      title: 'Blockchain-Secured Votes',
      description: 'Immutable vote storage with cryptographic integrity',
    },
    {
      icon: Shield,
      title: 'Zero-Knowledge Privacy',
      description: 'Your identity is never stored with your vote',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-primary rounded-2xl mb-6 shadow-lg">
          <Vote className="w-10 h-10 text-primary-foreground" />
        </div>
        <h1 className="text-4xl font-bold text-foreground mb-4">
          Secure Electronic Voting System
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          A tamper-proof, blockchain-secured voting platform with government-grade 
          identity verification and biometric authentication.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {features.map((feature, index) => (
          <Card 
            key={index} 
            variant="elevated"
            className="animate-slide-up"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card variant="outlined" className="mb-8 border-warning/30 bg-warning/5">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-6 h-6 text-warning flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-foreground mb-1">Before You Begin</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Ensure you have your <strong>Aadhaar Card</strong> and <strong>Voter ID</strong> ready</li>
                <li>• You will need to complete <strong>live face verification</strong> via camera</li>
                <li>• The entire process takes approximately <strong>5-7 minutes</strong></li>
                <li>• Your vote is final and cannot be changed once submitted</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="text-center">
        <Button 
          variant="hero" 
          size="xl" 
          onClick={handleStart}
          className="min-w-64"
        >
          {isAuthenticated ? (
            <>
              <Shield className="w-5 h-5" />
              Begin Secure Verification
            </>
          ) : (
            <>
              <LogIn className="w-5 h-5" />
              Sign In to Vote
            </>
          )}
        </Button>
        <p className="text-xs text-muted-foreground mt-4">
          By proceeding, you agree to the Election Commission's terms of electronic voting
        </p>
      </div>
    </div>
  );
}
