import { supabase } from '@/integrations/supabase/client';
import { Candidate } from '@/types/voting';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

interface VerificationResult {
  success: boolean;
  message: string;
  errorCode?: string;
  data?: any;
  sessionToken?: string;
  sessionId?: string;
}

interface BiometricResult {
  success: boolean;
  message: string;
  matchScore?: number;
  threshold?: number;
  livenessChecks?: string[];
  facesDetected?: number;
  spoofDetected?: boolean;
}

interface VoteResult {
  success: boolean;
  message: string;
  voteRecord?: {
    voteHash: string;
    merkleRoot: string;
    blockNumber: number;
    transactionId: string;
    timestamp: string;
  };
}

import * as mockDb from './mockGovernmentDb';

// Get auth token for API calls
async function getAuthToken(): Promise<string | null> {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token || null;
}

// Helper to get current verified voter from sessionStorage for demo persistence
const getVerifiedAadhaar = () => sessionStorage.getItem('verified_aadhaar');
const setVerifiedAadhaar = (aadhaar: string) => sessionStorage.setItem('verified_aadhaar', aadhaar);

// Verify Aadhaar number
export async function verifyAadhaar(aadhaarNumber: string): Promise<VerificationResult> {
  // Use mock DB instead of real API for demo
  const result = await mockDb.verifyAadhaar(aadhaarNumber);
  if (result.success) {
    setVerifiedAadhaar(aadhaarNumber);
    return {
      success: true,
      message: result.message,
      data: result.data,
      sessionToken: `mock-token-${Date.now()}`,
      sessionId: `mock-session-${Date.now()}`,
    };
  }
  return result;
}

// Verify Voter ID
export async function verifyVoterId(voterId: string, sessionToken: string): Promise<VerificationResult> {
  const currentVoterAadhaar = getVerifiedAadhaar();
  if (!currentVoterAadhaar) {
    return { success: false, message: 'Session expired or invalid', errorCode: 'INVALID_SESSION' };
  }
  
  const result = await mockDb.verifyVoterId(voterId, currentVoterAadhaar);
  return result;
}

// Verify SIR (Statistical Identification Record)
export async function verifySIR(sessionToken: string): Promise<VerificationResult> {
  const currentVoterAadhaar = getVerifiedAadhaar();
  if (!currentVoterAadhaar) {
    return { success: false, message: 'Session expired or invalid', errorCode: 'INVALID_SESSION' };
  }
  
  const { data: voter } = await mockDb.verifyAadhaar(currentVoterAadhaar);
  if (!voter) return { success: false, message: 'Voter record not found' };
  
  const result = await mockDb.verifySIR(voter);
  return result;
}

// Verify biometrics (face + liveness)
export async function verifyBiometric(
  sessionToken: string, 
  faceData: string, 
  livenessFrames: string[],
  simulateMultiFace?: boolean,
  simulateSpoof?: boolean
): Promise<BiometricResult> {
  const currentVoterAadhaar = getVerifiedAadhaar();
  if (!currentVoterAadhaar) {
    return { success: false, message: 'Not authenticated' };
  }

  const { data: voter } = await mockDb.verifyAadhaar(currentVoterAadhaar);
  if (!voter) return { success: false, message: 'Voter record not found' };

  const faceResult = await mockDb.verifyFace(faceData, voter);
  const livenessResult = await mockDb.verifyLiveness(livenessFrames);

  // Simulation logic for Demo
  const facesDetected = simulateMultiFace ? 2 : 1;
  const spoofDetected = !!simulateSpoof;

  const livenessChecks = [...livenessResult.checks];
  if (spoofDetected) {
    const idx = livenessChecks.findIndex(c => c.includes('Anti-spoofing'));
    if (idx !== -1) livenessChecks[idx] = 'Anti-spoofing: Failed (Static/Digital)';
  }
  if (facesDetected > 1) {
    const idx = livenessChecks.findIndex(c => c.includes('Solo person'));
    // If Solo person check isn't in mock checks, we'll add it or handle it in UI
    // The UI already shows 'Solo person detection' separately, but let's be consistent
  }

  const failureMessage = spoofDetected 
    ? 'Security Alert: Presentation attack detected (Photo/Video spoofing attempt).'
    : (facesDetected > 1 ? 'Security violation: Multiple faces detected. Please ensure you are alone.' : null);

  return {
    success: faceResult.success && livenessResult.success && facesDetected === 1 && !spoofDetected,
    message: failureMessage || (faceResult.success && livenessResult.success ? 'Biometric verification successful' : 'Biometric verification failed'),
    matchScore: faceResult.matchScore,
    threshold: 97,
    livenessChecks: livenessChecks,
    facesDetected: facesDetected,
    spoofDetected: spoofDetected,
  };
}

// Submit vote
export async function submitVote(sessionToken: string, candidateId: string): Promise<VoteResult> {
  const currentVoterAadhaar = getVerifiedAadhaar();
  if (!currentVoterAadhaar) {
    return { success: false, message: 'Not authenticated' };
  }

  // Simulate blockchain delay
  await new Promise(resolve => setTimeout(resolve, 2000));

  return {
    success: true,
    message: 'Vote submitted successfully',
    voteRecord: {
      voteHash: mockDb.generateVoteHash(),
      merkleRoot: mockDb.generateMerkleRoot(),
      blockNumber: Math.floor(Math.random() * 100000) + 1000000,
      transactionId: `tx_${Math.random().toString(16).slice(2, 10)}`,
      timestamp: new Date().toISOString(),
    },
  };
}

// Get candidates for constituency
export function getCandidates(constituency: string) {
  // In production, this would come from the database
  const allCandidates: Candidate[] = [
    {
      id: 'c1',
      name: 'Dr. Arun Mehta',
      party: 'National Progress Party',
      partySymbol: '🌻',
      constituency: 'Mumbai North',
      color: '#FEF3C7', // Amber 100
    },
    {
      id: 'c2',
      name: 'Smt. Lakshmi Devi',
      party: 'Democratic Alliance',
      partySymbol: '🪷',
      constituency: 'Mumbai North',
      color: '#FFEDD5', // Orange 100
    },
    {
      id: 'c3',
      name: 'Shri Vikram Rao',
      party: 'Citizens United Front',
      partySymbol: '⚖️',
      constituency: 'Mumbai North',
      color: '#E0F2FE', // Blue 100
    },
    {
      id: 'c5',
      name: 'Mala Roy',
      party: 'All India Trinamool Congress',
      partySymbol: '🌸',
      constituency: 'Kolkata South',
      color: '#F0FDF4', // Green 50
    },
    {
      id: 'c6',
      name: 'Debasree Chaudhuri',
      party: 'Bharatiya Janata Party',
      partySymbol: '🪷',
      constituency: 'Kolkata South',
      color: '#FFF7ED', // Orange 50
    },
    {
      id: 'c7',
      name: 'Saira Shah Halim',
      party: 'Communist Party of India (Marxist)',
      partySymbol: '⚒️',
      constituency: 'Kolkata South',
      color: '#FEF2F2', // Red 50
    },
    {
      id: 'c8',
      name: 'Asaduddin Owaisi',
      party: 'AIMIM',
      partySymbol: '🪁',
      constituency: 'Hyderabad',
      color: '#F0FDF4', // Green 50
    },
    {
      id: 'c9',
      name: 'K. Madhavi Latha',
      party: 'Bharatiya Janata Party',
      partySymbol: '🪷',
      constituency: 'Hyderabad',
      color: '#FFF7ED', // Orange 50
    },
    {
      id: 'c10',
      name: 'Sameer Waliullah',
      party: 'Indian National Congress',
      partySymbol: '✋',
      constituency: 'Hyderabad',
      color: '#E0F2FE', // Blue 50
    },
    {
      id: 'c11',
      name: 'Ramvir Singh Bidhuri',
      party: 'Bharatiya Janata Party',
      partySymbol: '🌸',
      constituency: 'Delhi South',
      color: '#FFF7ED', // Orange 50
    },
    {
      id: 'c12',
      name: 'Sahi Ram',
      party: 'Aam Aadmi Party',
      partySymbol: '🧹',
      constituency: 'Delhi South',
      color: '#F0FDF4', // Green 50
    },
    {
      id: 'c4',
      name: 'None of the Above',
      party: 'NOTA',
      partySymbol: '❌',
      constituency: 'ALL',
      color: '#FEF2F2', // Red 50
    },
  ];

  return allCandidates;
}
