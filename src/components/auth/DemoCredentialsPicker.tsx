import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Users, Search, Copy, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface DemoCredential {
  aadhaar: string;
  voterId: string;
  name: string;
  constituency: string;
  gender: string;
}

// Generate demo credentials list
function getDemoCredentials(): DemoCredential[] {
  const credentials: DemoCredential[] = [];
  
  // Original 3 demo voters
  credentials.push(
    { aadhaar: '123456789012', voterId: 'XYZ1234567', name: 'Rajesh Kumar Singh', constituency: 'Mumbai North', gender: 'male' },
    { aadhaar: '987654321098', voterId: 'ABC9876543', name: 'Priya Sharma', constituency: 'Delhi South', gender: 'female' },
    { aadhaar: '112233445566', voterId: 'HYD8877665', name: 'Vijay Joshi', constituency: 'Hyderabad', gender: 'male' },
    { aadhaar: '556677889900', voterId: 'DEL9988776', name: 'Kavita Kumar', constituency: 'Delhi South', gender: 'female' },
    { aadhaar: '121212121212', voterId: 'KOL7654321', name: 'Shweta Iyengar', constituency: 'Kolkata South', gender: 'female' },
    { aadhaar: '456789123456', voterId: 'DEF4567891', name: 'Amit Patel', constituency: 'Ahmedabad East', gender: 'male' }
  );
  
  // Generated voters
  const FIRST_NAMES_MALE = ['Rajesh', 'Amit', 'Vikram', 'Suresh', 'Arun', 'Deepak', 'Rohit', 'Sandeep', 'Manoj', 'Rahul', 'Ajay', 'Sanjay', 'Vijay', 'Anand', 'Krishna', 'Ramesh', 'Mahesh', 'Ganesh', 'Prakash', 'Satish'];
  const FIRST_NAMES_FEMALE = ['Priya', 'Anjali', 'Sunita', 'Kavita', 'Rekha', 'Meena', 'Lakshmi', 'Geeta', 'Anita', 'Pooja', 'Neha', 'Shweta', 'Ritu', 'Divya', 'Aarti', 'Shalini', 'Rashmi', 'Komal', 'Swati', 'Preeti'];
  const LAST_NAMES = ['Singh', 'Sharma', 'Patel', 'Kumar', 'Verma', 'Gupta', 'Rao', 'Reddy', 'Nair', 'Menon', 'Iyer', 'Iyengar', 'Joshi', 'Desai', 'Shah', 'Mehta', 'Chopra', 'Malhotra', 'Kapoor', 'Agarwal'];
  const CONSTITUENCIES = ['Mumbai North', 'Mumbai South', 'Delhi North', 'Delhi South', 'Ahmedabad East', 'Ahmedabad West', 'Bangalore North', 'Bangalore South', 'Chennai Central', 'Chennai South', 'Kolkata North', 'Kolkata South', 'Hyderabad', 'Pune', 'Jaipur', 'Lucknow', 'Patna', 'Bhopal', 'Chandigarh', 'Thiruvananthapuram'];
  const voterIdLetters = ['AAA', 'BBB', 'CCC', 'DDD', 'EEE', 'FFF', 'GGG', 'HHH', 'III', 'JJJ', 'KKK', 'LLL', 'MMM', 'NNN', 'OOO', 'PPP', 'QQQ', 'RRR', 'SSS', 'TTT'];
  
  for (let i = 0; i < 696; i++) {
    const gender = i % 2 === 0 ? 'male' : 'female';
    const firstName = gender === 'male' 
      ? FIRST_NAMES_MALE[i % FIRST_NAMES_MALE.length]
      : FIRST_NAMES_FEMALE[i % FIRST_NAMES_FEMALE.length];
    const lastName = LAST_NAMES[i % LAST_NAMES.length];
    const constituency = CONSTITUENCIES[i % CONSTITUENCIES.length];
    const aadhaar = String(100000000001 + i).padStart(12, '0');
    const voterId = voterIdLetters[i % voterIdLetters.length] + String(1000001 + i).slice(-7);
    
    credentials.push({
      aadhaar,
      voterId,
      name: `${firstName} ${lastName}`,
      constituency,
      gender,
    });
  }
  
  return credentials;
}

interface DemoCredentialsPickerProps {
  onSelect?: (aadhaar: string, voterId: string) => void;
}

export function DemoCredentialsPicker({ onSelect }: DemoCredentialsPickerProps) {
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  
  const credentials = getDemoCredentials();
  
  const filtered = credentials.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.aadhaar.includes(search) ||
    c.voterId.toLowerCase().includes(search.toLowerCase()) ||
    c.constituency.toLowerCase().includes(search.toLowerCase())
  );

  const copyToClipboard = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toast({
      title: 'Copied!',
      description: 'Credentials copied to clipboard',
    });
  };

  const handleSelect = (cred: DemoCredential) => {
    if (onSelect) {
      onSelect(cred.aadhaar, cred.voterId);
    }
    copyToClipboard(`Aadhaar: ${cred.aadhaar} | Voter ID: ${cred.voterId}`, cred.aadhaar);
  };

  return (
    <Card className="mt-6 border-dashed border-2 border-muted-foreground/30 bg-muted/20">
      <CardHeader className="pb-2 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            <CardTitle className="text-sm font-medium">
              Demo Credentials ({credentials.length} accounts)
            </CardTitle>
          </div>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="pt-2">
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, Aadhaar, Voter ID, or constituency..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-8 text-sm"
            />
          </div>
          
          <ScrollArea className="h-[280px] pr-3">
            <div className="space-y-2">
              {filtered.map((cred, idx) => (
                <div 
                  key={cred.aadhaar}
                  className="p-3 rounded-lg bg-background border border-border hover:border-primary/50 transition-colors cursor-pointer group"
                  onClick={() => handleSelect(cred)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm truncate">{cred.name}</span>
                        {idx < 3 && (
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                            Featured
                          </Badge>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs text-muted-foreground">
                        <div>
                          <span className="text-muted-foreground/70">Aadhaar:</span>{' '}
                          <span className="font-mono">{cred.aadhaar}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground/70">Voter ID:</span>{' '}
                          <span className="font-mono">{cred.voterId}</span>
                        </div>
                        <div className="col-span-2">
                          <span className="text-muted-foreground/70">Constituency:</span>{' '}
                          {cred.constituency}
                        </div>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelect(cred);
                      }}
                    >
                      {copiedId === cred.aadhaar ? (
                        <Check className="w-3.5 h-3.5 text-green-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </Button>
                  </div>
                </div>
              ))}
              
              {filtered.length === 0 && (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  No credentials found matching "{search}"
                </div>
              )}
            </div>
          </ScrollArea>
          
          <p className="text-[11px] text-muted-foreground mt-3 text-center">
            Click any credential to copy • Use during verification steps
          </p>
        </CardContent>
      )}
    </Card>
  );
}