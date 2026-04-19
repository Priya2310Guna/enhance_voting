import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useVoting } from '@/context/VotingContext';
import { getCandidates, submitVote } from '@/lib/votingApi';
import { Candidate } from '@/types/voting';
import { 
  Vote, 
  CheckCircle2, 
  AlertTriangle,
  ArrowLeft,
  Loader2,
  Shield
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function VotingStep() {
  const { 
    setCurrentStep, 
    voterData,
    setVoteRecord,
    sessionToken,
  } = useVoting();
  
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const candidates = voterData ? getCandidates(voterData.constituency) : [];

  const handleCandidateSelect = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
  };

  const handleSubmitVote = async () => {
    if (!selectedCandidate || !sessionToken) {
      toast({
        title: 'Error',
        description: 'Please select a candidate and ensure session is valid.',
        variant: 'destructive',
      });
      return;
    }
    
    setShowConfirmDialog(false);
    setIsSubmitting(true);

    try {
      const result = await submitVote(sessionToken, selectedCandidate.id);

      if (result.success && result.voteRecord) {
        setVoteRecord({
          voteHash: result.voteRecord.voteHash,
          timestamp: result.voteRecord.timestamp,
          blockNumber: result.voteRecord.blockNumber,
          merkleRoot: result.voteRecord.merkleRoot,
          transactionId: result.voteRecord.transactionId,
        });

        toast({
          title: 'Vote Submitted Successfully',
          description: 'Your vote has been securely recorded on the blockchain.',
        });

        setCurrentStep('confirmation');
      } else {
        toast({
          title: 'Vote Submission Failed',
          description: result.message || 'Unable to submit vote.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to submit vote. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <Card variant="verification">
        <CardHeader className="text-center pb-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4 mx-auto">
            <Vote className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Cast Your Vote</CardTitle>
          <CardDescription>
            {voterData?.constituency} • Select your preferred candidate
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Verified Voter Badge */}
          <div className="flex items-center justify-center gap-2 bg-success/10 text-success rounded-lg p-3">
            <CheckCircle2 className="w-5 h-5" />
            <span className="text-sm font-medium">
              Identity Verified: {voterData?.name}
            </span>
          </div>

          {/* Candidate List */}
          <div className="space-y-3">
            {candidates.map((candidate) => (
              <button
                key={candidate.id}
                onClick={() => handleCandidateSelect(candidate)}
                disabled={isSubmitting}
                className={cn(
                  'w-full p-4 rounded-xl border-2 text-left transition-all duration-200',
                  'hover:shadow-md focus:outline-none focus:ring-2 focus:ring-ring',
                  selectedCandidate?.id === candidate.id
                    ? 'border-primary bg-primary/5 shadow-md'
                    : 'border-border bg-card hover:border-primary/50'
                )}
              >
                <div className="flex items-center gap-4">
                  <div 
                    className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl"
                    style={{ backgroundColor: candidate.color || 'var(--muted)' }}
                  >
                    {candidate.partySymbol}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">{candidate.name}</h3>
                    <p className="text-sm text-muted-foreground">{candidate.party}</p>
                  </div>
                  <div className={cn(
                    'w-6 h-6 rounded-full border-2 transition-all',
                    selectedCandidate?.id === candidate.id
                      ? 'border-primary bg-primary'
                      : 'border-muted-foreground/30'
                  )}>
                    {selectedCandidate?.id === candidate.id && (
                      <CheckCircle2 className="w-5 h-5 text-primary-foreground" />
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Security Notice */}
          <div className="bg-muted/50 rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <Shield className="w-4 h-4 text-primary" />
              <span className="font-medium">Vote Security</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Your vote will be encrypted and stored on a blockchain ledger. 
              Your identity is never associated with your vote choice.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              size="lg"
              className="flex-1"
              onClick={() => setCurrentStep('face-recognition')}
              disabled={isSubmitting}
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </Button>
            
            <Button
              variant="hero"
              size="lg"
              className="flex-1"
              onClick={() => setShowConfirmDialog(true)}
              disabled={!selectedCandidate || isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Recording Vote...
                </>
              ) : (
                <>
                  <Vote className="w-5 h-5" />
                  Submit Vote
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-warning" />
              Confirm Your Vote
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-4">
              <p>You are about to cast your vote for:</p>
              {selectedCandidate && (
                <div className="bg-muted rounded-lg p-4 flex items-center gap-4">
                  <div 
                    className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
                    style={{ backgroundColor: selectedCandidate.color || 'var(--muted)' }}
                  >
                    {selectedCandidate.partySymbol}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{selectedCandidate.name}</p>
                    <p className="text-sm">{selectedCandidate.party}</p>
                  </div>
                </div>
              )}
              <p className="text-destructive font-medium">
                This action cannot be undone. Your vote is final.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Go Back</AlertDialogCancel>
            <AlertDialogAction onClick={handleSubmitVote} className="bg-primary">
              Confirm & Submit
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
