import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { 
  VerificationStatus, 
  VerificationStep, 
  VoteRecord,
  SecurityLog 
} from '@/types/voting';
import { supabase } from '@/integrations/supabase/client';
import { User, Session } from '@supabase/supabase-js';

interface VoterData {
  name: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  constituency: string;
  pollingStation: string;
}

interface VotingContextType {
  // Auth state
  user: User | null;
  session: Session | null;
  isAuthenticated: boolean;
  signOut: () => Promise<void>;
  
  // Voting state
  currentStep: VerificationStep;
  setCurrentStep: (step: VerificationStep) => void;
  voterData: VoterData | null;
  setVoterData: (data: VoterData | null) => void;
  verificationStatus: VerificationStatus;
  updateVerificationStatus: (key: keyof VerificationStatus, status: VerificationStatus[keyof VerificationStatus]) => void;
  voteRecord: VoteRecord | null;
  setVoteRecord: (record: VoteRecord | null) => void;
  securityLogs: SecurityLog[];
  addSecurityLog: (log: Omit<SecurityLog, 'id' | 'timestamp'>) => void;
  resetVoting: () => void;
  
  // Input state
  aadhaarInput: string;
  setAadhaarInput: (value: string) => void;
  voterIdInput: string;
  setVoterIdInput: (value: string) => void;
  
  // Session token from backend
  sessionToken: string | null;
  setSessionToken: (token: string | null) => void;
  sessionId: string | null;
  setSessionId: (id: string | null) => void;
}

const initialVerificationStatus: VerificationStatus = {
  aadhaar: 'pending',
  voterId: 'pending',
  sir: 'pending',
  face: 'pending',
  liveness: 'pending',
};

const VotingContext = createContext<VotingContextType | undefined>(undefined);

export function VotingProvider({ children }: { children: React.ReactNode }) {
  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  
  // Voting state
  const [currentStep, setCurrentStep] = useState<VerificationStep>('welcome');
  const [voterData, setVoterData] = useState<VoterData | null>(null);
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>(initialVerificationStatus);
  const [voteRecord, setVoteRecord] = useState<VoteRecord | null>(null);
  const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>([]);
  const [aadhaarInput, setAadhaarInput] = useState('');
  const [voterIdInput, setVoterIdInput] = useState('');
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);

  // Auth effect
  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Real-time security logs subscription
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('security-logs')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'security_audit_logs',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const newLog = payload.new as any;
          setSecurityLogs(prev => [{
            id: newLog.id,
            timestamp: newLog.created_at,
            action: newLog.action,
            status: newLog.status as 'success' | 'warning' | 'error',
            details: newLog.details,
            ipAddress: newLog.ip_address,
          }, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    resetVoting();
  }, []);

  const updateVerificationStatus = useCallback((
    key: keyof VerificationStatus, 
    status: VerificationStatus[keyof VerificationStatus]
  ) => {
    setVerificationStatus(prev => ({ ...prev, [key]: status }));
  }, []);

  const addSecurityLog = useCallback((log: Omit<SecurityLog, 'id' | 'timestamp'>) => {
    const newLog: SecurityLog = {
      ...log,
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    setSecurityLogs(prev => [newLog, ...prev]);
  }, []);

  const resetVoting = useCallback(() => {
    setCurrentStep('welcome');
    setVoterData(null);
    setVerificationStatus(initialVerificationStatus);
    setVoteRecord(null);
    setAadhaarInput('');
    setVoterIdInput('');
    setSessionToken(null);
    setSessionId(null);
    setSecurityLogs([]);
  }, []);

  const isAuthenticated = !!user && !!session;

  return (
    <VotingContext.Provider
      value={{
        user,
        session,
        isAuthenticated,
        signOut,
        currentStep,
        setCurrentStep,
        voterData,
        setVoterData,
        verificationStatus,
        updateVerificationStatus,
        voteRecord,
        setVoteRecord,
        securityLogs,
        addSecurityLog,
        resetVoting,
        aadhaarInput,
        setAadhaarInput,
        voterIdInput,
        setVoterIdInput,
        sessionToken,
        setSessionToken,
        sessionId,
        setSessionId,
      }}
    >
      {children}
    </VotingContext.Provider>
  );
}

export function useVoting() {
  const context = useContext(VotingContext);
  if (context === undefined) {
    throw new Error('useVoting must be used within a VotingProvider');
  }
  return context;
}
