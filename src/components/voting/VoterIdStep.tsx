import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useVoting } from '@/context/VotingContext';
import { verifyVoterId } from '@/lib/votingApi';
import { User, Loader2, CheckCircle2, XCircle, Shield, ArrowRight, ArrowLeft, UserCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

export function VoterIdStep() {
  const { 
    setCurrentStep, 
    voterIdInput, 
    setVoterIdInput, 
    aadhaarInput,
    voterData,
    updateVerificationStatus,
    sessionToken,
  } = useVoting();
  
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<'success' | 'failed' | null>(null);

  const formatVoterId = (value: string) => {
    const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
    return cleaned;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatVoterId(e.target.value);
    setVoterIdInput(formatted);
    setVerificationResult(null);
  };

  const handleVerify = async () => {
    if (voterIdInput.length !== 10) {
      toast({
        title: 'Invalid Voter ID',
        description: 'Please enter a valid Voter ID (3 letters + 7 digits).',
        variant: 'destructive',
      });
      return;
    }

    if (!sessionToken) {
      toast({
        title: 'Session Error',
        description: 'Verification session not found. Please restart.',
        variant: 'destructive',
      });
      return;
    }

    setIsVerifying(true);
    updateVerificationStatus('voterId', 'verifying');

    try {
      const result = await verifyVoterId(voterIdInput, sessionToken);
      
      if (result.success) {
        setVerificationResult('success');
        updateVerificationStatus('voterId', 'verified');

        toast({
          title: 'Voter ID Verified',
          description: 'Identity cross-verification successful. Proceeding to SIR check.',
        });

        setTimeout(() => {
          setCurrentStep('sir-verification');
        }, 1500);
      } else {
        setVerificationResult('failed');
        updateVerificationStatus('voterId', 'failed');

        toast({
          title: 'Verification Failed',
          description: result.message,
          variant: 'destructive',
        });
      }
    } catch (error) {
      setVerificationResult('failed');
      updateVerificationStatus('voterId', 'failed');
      
      toast({
        title: 'Verification Error',
        description: 'Unable to verify Voter ID. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto animate-fade-in">
      {voterData && (
        <Card variant="outlined" className="mb-6 border-success/30 bg-success/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center">
                <UserCheck className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{voterData.name}</p>
                <p className="text-xs text-muted-foreground">Aadhaar: ****{aadhaarInput.slice(-4)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card variant="verification">
        <CardHeader className="text-center pb-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4 mx-auto">
            <User className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Voter ID Verification</CardTitle>
          <CardDescription>
            Enter your EPIC (Voter ID) number to cross-verify with Aadhaar record
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="voterId" className="text-sm font-medium">
              Voter ID (EPIC) Number
            </Label>
            <div className="relative">
              <Input
                id="voterId"
                type="text"
                value={voterIdInput}
                onChange={handleInputChange}
                placeholder="ABC1234567"
                className={cn(
                  'text-center text-xl tracking-widest font-mono h-14 uppercase',
                  verificationResult === 'success' && 'border-success bg-success/5',
                  verificationResult === 'failed' && 'border-destructive bg-destructive/5'
                )}
                disabled={isVerifying}
              />
              {verificationResult === 'success' && (
                <CheckCircle2 className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 text-success" />
              )}
              {verificationResult === 'failed' && (
                <XCircle className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 text-destructive" />
              )}
            </div>
            <p className="text-xs text-muted-foreground text-center">
              Format: 3 letters + 7 digits (e.g., XYZ1234567)
            </p>
          </div>

          <div className="bg-muted/50 rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <Shield className="w-4 h-4 text-primary" />
              <span className="font-medium">Cross-Verification Check</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Your Voter ID will be verified against the Electoral Roll and cross-checked 
              with your Aadhaar record to ensure identity match.
            </p>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              size="lg"
              className="flex-1"
              onClick={() => setCurrentStep('aadhaar')}
              disabled={isVerifying}
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </Button>
            <Button
              variant="hero"
              size="lg"
              className="flex-1"
              onClick={handleVerify}
              disabled={voterIdInput.length !== 10 || isVerifying}
            >
              {isVerifying ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  Verify
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </Button>
          </div>

          <div className="text-center">
            <p className="text-xs text-muted-foreground">
              Demo Voter ID: <code className="bg-muted px-2 py-1 rounded">XYZ1234567</code>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
