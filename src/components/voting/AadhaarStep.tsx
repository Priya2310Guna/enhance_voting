import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useVoting } from '@/context/VotingContext';
import { verifyAadhaar } from '@/lib/votingApi';
import { CreditCard, Loader2, CheckCircle2, XCircle, Shield, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

export function AadhaarStep() {
  const { 
    setCurrentStep, 
    aadhaarInput, 
    setAadhaarInput, 
    setVoterData,
    updateVerificationStatus,
    setSessionToken,
    setSessionId,
  } = useVoting();
  
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<'success' | 'failed' | null>(null);

  const formatAadhaar = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 12);
    const parts = [];
    for (let i = 0; i < digits.length; i += 4) {
      parts.push(digits.slice(i, i + 4));
    }
    return parts.join(' ');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\s/g, '');
    if (/^\d*$/.test(raw) && raw.length <= 12) {
      setAadhaarInput(raw);
      setVerificationResult(null);
    }
  };

  const handleVerify = async () => {
    if (aadhaarInput.length !== 12) {
      toast({
        title: 'Invalid Aadhaar Number',
        description: 'Please enter a valid 12-digit Aadhaar number.',
        variant: 'destructive',
      });
      return;
    }

    setIsVerifying(true);
    updateVerificationStatus('aadhaar', 'verifying');

    try {
      const result = await verifyAadhaar(aadhaarInput);
      
      if (result.success && result.data) {
        setVerificationResult('success');
        updateVerificationStatus('aadhaar', 'verified');
        setVoterData({
          name: result.data.name,
          dateOfBirth: result.data.dateOfBirth,
          gender: result.data.gender,
          constituency: result.data.constituency,
          pollingStation: result.data.pollingStation,
        });
        
        if (result.sessionToken) {
          setSessionToken(result.sessionToken);
        }
        if (result.sessionId) {
          setSessionId(result.sessionId);
        }

        toast({
          title: 'Aadhaar Verified',
          description: `Welcome, ${result.data.name}. Proceeding to Voter ID verification.`,
        });

        setTimeout(() => {
          setCurrentStep('voter-id');
        }, 1500);
      } else {
        setVerificationResult('failed');
        updateVerificationStatus('aadhaar', 'failed');

        toast({
          title: 'Verification Failed',
          description: result.message,
          variant: 'destructive',
        });
      }
    } catch (error) {
      setVerificationResult('failed');
      updateVerificationStatus('aadhaar', 'failed');
      
      toast({
        title: 'Verification Error',
        description: 'Unable to connect to verification service. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto animate-fade-in">
      <Card variant="verification">
        <CardHeader className="text-center pb-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4 mx-auto">
            <CreditCard className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Aadhaar Verification</CardTitle>
          <CardDescription>
            Enter your 12-digit Aadhaar number for government database verification
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="aadhaar" className="text-sm font-medium">
              Aadhaar Number
            </Label>
            <div className="relative">
              <Input
                id="aadhaar"
                type="text"
                value={formatAadhaar(aadhaarInput)}
                onChange={handleInputChange}
                placeholder="XXXX XXXX XXXX"
                className={cn(
                  'text-center text-xl tracking-widest font-mono h-14',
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
              {aadhaarInput.length}/12 digits
            </p>
          </div>

          <div className="bg-muted/50 rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <Shield className="w-4 h-4 text-primary" />
              <span className="font-medium">Security Notice</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Your Aadhaar is verified directly against UIDAI database. 
              We store only a SHA-512 hash, never your raw Aadhaar number. 
              All transmissions are encrypted with AES-256.
            </p>
          </div>

          <Button
            variant="hero"
            size="lg"
            className="w-full"
            onClick={handleVerify}
            disabled={aadhaarInput.length !== 12 || isVerifying}
          >
            {isVerifying ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Verifying with UIDAI...
              </>
            ) : (
              <>
                Verify Aadhaar
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </Button>

          <div className="text-center">
            <p className="text-xs text-muted-foreground">
              Demo Aadhaar: <code className="bg-muted px-2 py-1 rounded">123456789012</code>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
