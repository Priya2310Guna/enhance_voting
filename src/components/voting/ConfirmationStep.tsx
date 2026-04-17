import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useVoting } from '@/context/VotingContext';
import { 
  CheckCircle2, 
  Shield, 
  Hash,
  Clock,
  Box,
  FileText,
  Download,
  Home,
  Copy
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export function ConfirmationStep() {
  const { voteRecord, voterData, resetVoting } = useVoting();

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: 'Copied',
      description: `${label} copied to clipboard.`,
    });
  };

  const handleDownloadReceipt = () => {
    if (!voteRecord || !voterData) return;

    const receipt = `
====================================
    ELECTRONIC VOTING RECEIPT
====================================

Voter: ${voterData.name}
Constituency: ${voterData.constituency}
Polling Station: ${voterData.pollingStation}

------------------------------------
BLOCKCHAIN VERIFICATION
------------------------------------

Vote Hash: ${voteRecord.voteHash}

Transaction ID: ${voteRecord.transactionId}

Block Number: ${voteRecord.blockNumber}

Merkle Root: ${voteRecord.merkleRoot}

Timestamp: ${new Date(voteRecord.timestamp).toLocaleString()}

------------------------------------

This receipt confirms your vote has been
securely recorded on the blockchain.

Your vote choice is NOT stored with this
receipt to ensure ballot secrecy.

====================================
    ELECTION COMMISSION OF INDIA
====================================
    `;

    const blob = new Blob([receipt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vote-receipt-${voteRecord.blockNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: 'Receipt Downloaded',
      description: 'Your voting receipt has been saved.',
    });
  };

  if (!voteRecord) {
    return (
      <div className="max-w-lg mx-auto text-center py-12">
        <p className="text-muted-foreground">No vote record found.</p>
        <Button onClick={resetVoting} className="mt-4">
          Start Over
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      {/* Success Banner */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-24 h-24 bg-success/20 rounded-full mb-6 animate-scale-in">
          <CheckCircle2 className="w-12 h-12 text-success" />
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Vote Successfully Recorded
        </h1>
        <p className="text-muted-foreground">
          Your vote has been securely stored on the blockchain
        </p>
      </div>

      <Card variant="verification" className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            Blockchain Verification
          </CardTitle>
          <CardDescription>
            Your vote is immutably recorded with cryptographic proof
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Vote Hash */}
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Hash className="w-4 h-4 text-primary" />
                Vote Hash
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(voteRecord.voteHash, 'Vote hash')}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            <code className="text-xs text-muted-foreground break-all font-mono">
              {voteRecord.voteHash}
            </code>
          </div>

          {/* Transaction Details Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-muted/50 rounded-lg p-4">
              <div className="flex items-center gap-2 text-sm font-medium mb-1">
                <Box className="w-4 h-4 text-primary" />
                Block Number
              </div>
              <p className="text-lg font-mono font-semibold">
                #{voteRecord.blockNumber.toLocaleString()}
              </p>
            </div>

            <div className="bg-muted/50 rounded-lg p-4">
              <div className="flex items-center gap-2 text-sm font-medium mb-1">
                <Clock className="w-4 h-4 text-primary" />
                Timestamp
              </div>
              <p className="text-sm font-medium">
                {new Date(voteRecord.timestamp).toLocaleString()}
              </p>
            </div>
          </div>

          {/* Merkle Root */}
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <FileText className="w-4 h-4 text-primary" />
                Merkle Root
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(voteRecord.merkleRoot, 'Merkle root')}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            <code className="text-xs text-muted-foreground break-all font-mono">
              {voteRecord.merkleRoot}
            </code>
          </div>

          {/* Transaction ID */}
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Shield className="w-4 h-4 text-primary" />
                Transaction ID
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(voteRecord.transactionId, 'Transaction ID')}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            <code className="text-xs text-muted-foreground break-all font-mono">
              {voteRecord.transactionId}
            </code>
          </div>
        </CardContent>
      </Card>

      {/* Privacy Notice */}
      <Card variant="outlined" className="mb-6 border-success/30 bg-success/5">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-foreground mb-1">Ballot Secrecy Preserved</h4>
              <p className="text-sm text-muted-foreground">
                Your vote choice is NOT stored on the blockchain or this receipt. 
                Only the cryptographic proof of your vote exists, ensuring complete ballot secrecy 
                while maintaining verifiability.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <Button
          variant="outline"
          size="lg"
          className="flex-1"
          onClick={handleDownloadReceipt}
        >
          <Download className="w-5 h-5" />
          Download Receipt
        </Button>
        <Button
          variant="hero"
          size="lg"
          className="flex-1"
          onClick={resetVoting}
        >
          <Home className="w-5 h-5" />
          Return Home
        </Button>
      </div>

      <p className="text-center text-xs text-muted-foreground mt-6">
        Thank you for participating in the democratic process.
      </p>
    </div>
  );
}
