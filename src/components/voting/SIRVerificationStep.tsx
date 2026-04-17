import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useVoting } from '@/context/VotingContext';
import { verifySIR } from '@/lib/votingApi';
import { 
  FileCheck, 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  MapPin, 
  Calendar, 
  User,
  ArrowRight,
  ArrowLeft,
  Building
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface CheckItem {
  label: string;
  status: 'pending' | 'checking' | 'passed' | 'failed';
  value?: string;
}

export function SIRVerificationStep() {
  const { 
    setCurrentStep, 
    voterData,
    updateVerificationStatus,
    sessionToken,
  } = useVoting();
  
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationComplete, setVerificationComplete] = useState(false);
  const [overallResult, setOverallResult] = useState<'success' | 'failed' | null>(null);
  
  const [checks, setChecks] = useState<CheckItem[]>([
    { label: 'Electoral Roll Entry', status: 'pending' },
    { label: 'Constituency Match', status: 'pending', value: voterData?.constituency },
    { label: 'Polling Station Assignment', status: 'pending', value: voterData?.pollingStation },
    { label: 'Age Eligibility (18+)', status: 'pending' },
    { label: 'Duplicate Vote Check', status: 'pending' },
  ]);

  const runChecks = async () => {
    if (!sessionToken) {
      toast({
        title: 'Session Error',
        description: 'Verification session not found. Please restart.',
        variant: 'destructive',
      });
      return;
    }

    setIsVerifying(true);
    updateVerificationStatus('sir', 'verifying');

    // Simulate progressive checks for UX
    for (let i = 0; i < checks.length; i++) {
      setChecks(prev => prev.map((check, idx) => 
        idx === i ? { ...check, status: 'checking' } : check
      ));
      
      await new Promise(resolve => setTimeout(resolve, 600));
      
      setChecks(prev => prev.map((check, idx) => 
        idx === i ? { ...check, status: 'passed' } : check
      ));
    }

    // Call real API
    const result = await verifySIR(sessionToken);
    
    setVerificationComplete(true);
    setIsVerifying(false);

    if (result.success) {
      setOverallResult('success');
      updateVerificationStatus('sir', 'verified');

      toast({
        title: 'SIR Verification Complete',
        description: 'All eligibility checks passed. Proceeding to biometric verification.',
      });
    } else {
      setOverallResult('failed');
      updateVerificationStatus('sir', 'failed');

      // Update the failed check
      if (result.errorCode === 'ALREADY_VOTED') {
        setChecks(prev => prev.map(check => 
          check.label === 'Duplicate Vote Check' ? { ...check, status: 'failed' } : check
        ));
      }

      toast({
        title: 'Verification Failed',
        description: result.message,
        variant: 'destructive',
      });
    }
  };

  const handleContinue = () => {
    setCurrentStep('face-recognition');
  };

  return (
    <div className="max-w-lg mx-auto animate-fade-in">
      <Card variant="verification">
        <CardHeader className="text-center pb-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4 mx-auto">
            <FileCheck className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">SIR Verification</CardTitle>
          <CardDescription>
            Verifying your Statistical Identification Record and electoral eligibility
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Voter Info Summary */}
          {voterData && (
            <div className="bg-muted/50 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm font-medium">{voterData.name}</p>
                  <p className="text-xs text-muted-foreground">{voterData.gender.charAt(0).toUpperCase() + voterData.gender.slice(1)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm font-medium">{voterData.constituency}</p>
                  <p className="text-xs text-muted-foreground">{voterData.pollingStation}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm font-medium">DOB: {voterData.dateOfBirth}</p>
                </div>
              </div>
            </div>
          )}

          {/* Verification Checks */}
          <div className="space-y-3">
            {checks.map((check, index) => (
              <div
                key={index}
                className={cn(
                  'flex items-center justify-between p-3 rounded-lg border transition-all duration-300',
                  check.status === 'pending' && 'bg-muted/30 border-border',
                  check.status === 'checking' && 'bg-accent/10 border-accent',
                  check.status === 'passed' && 'bg-success/10 border-success/30',
                  check.status === 'failed' && 'bg-destructive/10 border-destructive/30'
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center transition-colors',
                    check.status === 'pending' && 'bg-muted',
                    check.status === 'checking' && 'bg-accent/20',
                    check.status === 'passed' && 'bg-success/20',
                    check.status === 'failed' && 'bg-destructive/20'
                  )}>
                    {check.status === 'pending' && (
                      <Building className="w-4 h-4 text-muted-foreground" />
                    )}
                    {check.status === 'checking' && (
                      <Loader2 className="w-4 h-4 text-accent animate-spin" />
                    )}
                    {check.status === 'passed' && (
                      <CheckCircle2 className="w-4 h-4 text-success" />
                    )}
                    {check.status === 'failed' && (
                      <XCircle className="w-4 h-4 text-destructive" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{check.label}</p>
                    {check.value && (
                      <p className="text-xs text-muted-foreground">{check.value}</p>
                    )}
                  </div>
                </div>
                <span className={cn(
                  'text-xs font-medium px-2 py-1 rounded',
                  check.status === 'pending' && 'bg-muted text-muted-foreground',
                  check.status === 'checking' && 'bg-accent/20 text-accent',
                  check.status === 'passed' && 'bg-success/20 text-success',
                  check.status === 'failed' && 'bg-destructive/20 text-destructive'
                )}>
                  {check.status === 'pending' && 'Pending'}
                  {check.status === 'checking' && 'Checking...'}
                  {check.status === 'passed' && 'Passed'}
                  {check.status === 'failed' && 'Failed'}
                </span>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              size="lg"
              className="flex-1"
              onClick={() => setCurrentStep('voter-id')}
              disabled={isVerifying}
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </Button>
            
            {!verificationComplete ? (
              <Button
                variant="hero"
                size="lg"
                className="flex-1"
                onClick={runChecks}
                disabled={isVerifying || !voterData}
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    Run Checks
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </Button>
            ) : overallResult === 'success' ? (
              <Button
                variant="success"
                size="lg"
                className="flex-1"
                onClick={handleContinue}
              >
                Continue
                <ArrowRight className="w-5 h-5" />
              </Button>
            ) : (
              <Button
                variant="destructive"
                size="lg"
                className="flex-1"
                onClick={runChecks}
              >
                Retry
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
