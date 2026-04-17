import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { useAdminRole } from '@/hooks/useAdminRole';
import { 
  Users, Vote, Shield, ChartBar, ArrowLeft, 
  Loader2, CheckCircle, XCircle, Clock, MapPin 
} from 'lucide-react';

interface VoterRegistration {
  id: string;
  name: string;
  constituency: string;
  gender: string;
  aadhaar_verified: boolean;
  voter_id_verified: boolean;
  sir_verified: boolean;
  face_verified: boolean;
  created_at: string;
}

interface VoteRecord {
  id: string;
  constituency: string;
  transaction_id: string;
  block_number: number;
  timestamp: string;
}

interface Stats {
  totalRegistrations: number;
  totalVotes: number;
  verifiedVoters: number;
  constituencyBreakdown: Record<string, { registrations: number; votes: number }>;
}

export default function AdminPage() {
  const navigate = useNavigate();
  const { isAdmin, isLoading: roleLoading } = useAdminRole();
  const [registrations, setRegistrations] = useState<VoterRegistration[]>([]);
  const [votes, setVotes] = useState<VoteRecord[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalRegistrations: 0,
    totalVotes: 0,
    verifiedVoters: 0,
    constituencyBreakdown: {},
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!roleLoading && !isAdmin) {
      navigate('/');
    }
  }, [isAdmin, roleLoading, navigate]);

  useEffect(() => {
    if (isAdmin) {
      fetchData();
    }
  }, [isAdmin]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Fetch registrations
      const { data: regData, error: regError } = await supabase
        .from('voter_registrations')
        .select('id, name, constituency, gender, aadhaar_verified, voter_id_verified, sir_verified, face_verified, created_at')
        .order('created_at', { ascending: false });

      if (regError) throw regError;
      setRegistrations(regData || []);

      // Fetch votes
      const { data: voteData, error: voteError } = await supabase
        .from('votes')
        .select('id, constituency, transaction_id, block_number, timestamp')
        .order('timestamp', { ascending: false });

      if (voteError) throw voteError;
      setVotes(voteData || []);

      // Calculate stats
      const verifiedCount = (regData || []).filter(r => 
        r.aadhaar_verified && r.voter_id_verified && r.sir_verified && r.face_verified
      ).length;

      const breakdown: Record<string, { registrations: number; votes: number }> = {};
      
      (regData || []).forEach(r => {
        if (!breakdown[r.constituency]) {
          breakdown[r.constituency] = { registrations: 0, votes: 0 };
        }
        breakdown[r.constituency].registrations++;
      });

      (voteData || []).forEach(v => {
        if (!breakdown[v.constituency]) {
          breakdown[v.constituency] = { registrations: 0, votes: 0 };
        }
        breakdown[v.constituency].votes++;
      });

      setStats({
        totalRegistrations: regData?.length || 0,
        totalVotes: voteData?.length || 0,
        verifiedVoters: verifiedCount,
        constituencyBreakdown: breakdown,
      });
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (roleLoading) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  const VerificationBadge = ({ verified }: { verified: boolean | null }) => (
    verified ? (
      <CheckCircle className="w-4 h-4 text-green-500" />
    ) : (
      <XCircle className="w-4 h-4 text-red-500" />
    )
  );

  return (
    <div className="min-h-screen bg-gradient-hero p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <Shield className="w-6 h-6 text-primary" />
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground text-sm">
              Election Management & Statistics
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Registrations</p>
                  <p className="text-3xl font-bold">{stats.totalRegistrations}</p>
                </div>
                <Users className="w-10 h-10 text-primary/20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Votes Cast</p>
                  <p className="text-3xl font-bold">{stats.totalVotes}</p>
                </div>
                <Vote className="w-10 h-10 text-primary/20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Verified Voters</p>
                  <p className="text-3xl font-bold">{stats.verifiedVoters}</p>
                </div>
                <CheckCircle className="w-10 h-10 text-green-500/20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Constituencies</p>
                  <p className="text-3xl font-bold">{Object.keys(stats.constituencyBreakdown).length}</p>
                </div>
                <MapPin className="w-10 h-10 text-primary/20" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="registrations" className="space-y-4">
          <TabsList>
            <TabsTrigger value="registrations" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Registrations
            </TabsTrigger>
            <TabsTrigger value="votes" className="flex items-center gap-2">
              <Vote className="w-4 h-4" />
              Votes
            </TabsTrigger>
            <TabsTrigger value="constituencies" className="flex items-center gap-2">
              <ChartBar className="w-4 h-4" />
              By Constituency
            </TabsTrigger>
          </TabsList>

          <TabsContent value="registrations">
            <Card>
              <CardHeader>
                <CardTitle>Voter Registrations</CardTitle>
                <CardDescription>All registered voters in the system</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                ) : registrations.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No registrations yet
                  </div>
                ) : (
                  <ScrollArea className="h-[400px]">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Constituency</TableHead>
                          <TableHead>Gender</TableHead>
                          <TableHead className="text-center">Aadhaar</TableHead>
                          <TableHead className="text-center">Voter ID</TableHead>
                          <TableHead className="text-center">SIR</TableHead>
                          <TableHead className="text-center">Face</TableHead>
                          <TableHead>Registered</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {registrations.map((reg) => (
                          <TableRow key={reg.id}>
                            <TableCell className="font-medium">{reg.name}</TableCell>
                            <TableCell>{reg.constituency}</TableCell>
                            <TableCell className="capitalize">{reg.gender}</TableCell>
                            <TableCell className="text-center">
                              <VerificationBadge verified={reg.aadhaar_verified} />
                            </TableCell>
                            <TableCell className="text-center">
                              <VerificationBadge verified={reg.voter_id_verified} />
                            </TableCell>
                            <TableCell className="text-center">
                              <VerificationBadge verified={reg.sir_verified} />
                            </TableCell>
                            <TableCell className="text-center">
                              <VerificationBadge verified={reg.face_verified} />
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(reg.created_at).toLocaleDateString()}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="votes">
            <Card>
              <CardHeader>
                <CardTitle>Vote Records</CardTitle>
                <CardDescription>Blockchain-secured vote transactions (no voter identity)</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                ) : votes.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No votes cast yet
                  </div>
                ) : (
                  <ScrollArea className="h-[400px]">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Transaction ID</TableHead>
                          <TableHead>Constituency</TableHead>
                          <TableHead>Block #</TableHead>
                          <TableHead>Timestamp</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {votes.map((vote) => (
                          <TableRow key={vote.id}>
                            <TableCell className="font-mono text-xs">
                              {vote.transaction_id.slice(0, 16)}...
                            </TableCell>
                            <TableCell>{vote.constituency}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{vote.block_number}</Badge>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(vote.timestamp).toLocaleString()}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="constituencies">
            <Card>
              <CardHeader>
                <CardTitle>Constituency Breakdown</CardTitle>
                <CardDescription>Registrations and votes by constituency</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                ) : Object.keys(stats.constituencyBreakdown).length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No data available
                  </div>
                ) : (
                  <ScrollArea className="h-[400px]">
                    <div className="grid gap-4">
                      {Object.entries(stats.constituencyBreakdown).map(([name, data]) => (
                        <div key={name} className="flex items-center justify-between p-4 rounded-lg border bg-muted/30">
                          <div className="flex items-center gap-3">
                            <MapPin className="w-5 h-5 text-primary" />
                            <span className="font-medium">{name}</span>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="text-center">
                              <p className="text-lg font-bold">{data.registrations}</p>
                              <p className="text-xs text-muted-foreground">Registrations</p>
                            </div>
                            <div className="text-center">
                              <p className="text-lg font-bold">{data.votes}</p>
                              <p className="text-xs text-muted-foreground">Votes</p>
                            </div>
                            <div className="text-center">
                              <p className="text-lg font-bold">
                                {data.registrations > 0 
                                  ? Math.round((data.votes / data.registrations) * 100) 
                                  : 0}%
                              </p>
                              <p className="text-xs text-muted-foreground">Turnout</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
