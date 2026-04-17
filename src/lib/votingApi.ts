import { supabase } from '@/integrations/supabase/client';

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

// Get auth token for API calls
async function getAuthToken(): Promise<string | null> {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token || null;
}

// Verify Aadhaar number
export async function verifyAadhaar(aadhaarNumber: string): Promise<VerificationResult> {
  const token = await getAuthToken();
  if (!token) {
    return { success: false, message: 'Not authenticated', errorCode: 'NOT_AUTHENTICATED' };
  }

  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/verify-aadhaar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ aadhaarNumber }),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Aadhaar verification error:', error);
    return { success: false, message: 'Failed to connect to verification service', errorCode: 'CONNECTION_ERROR' };
  }
}

// Verify Voter ID
export async function verifyVoterId(voterId: string, sessionToken: string): Promise<VerificationResult> {
  const token = await getAuthToken();
  if (!token) {
    return { success: false, message: 'Not authenticated', errorCode: 'NOT_AUTHENTICATED' };
  }

  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/verify-voter-id`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ voterId, sessionToken }),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Voter ID verification error:', error);
    return { success: false, message: 'Failed to connect to verification service', errorCode: 'CONNECTION_ERROR' };
  }
}

// Verify SIR (Statistical Identification Record)
export async function verifySIR(sessionToken: string): Promise<VerificationResult> {
  const token = await getAuthToken();
  if (!token) {
    return { success: false, message: 'Not authenticated', errorCode: 'NOT_AUTHENTICATED' };
  }

  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/verify-sir`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ sessionToken }),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('SIR verification error:', error);
    return { success: false, message: 'Failed to connect to verification service', errorCode: 'CONNECTION_ERROR' };
  }
}

// Verify biometrics (face + liveness)
export async function verifyBiometric(
  sessionToken: string, 
  faceData: string, 
  livenessFrames: string[]
): Promise<BiometricResult> {
  const token = await getAuthToken();
  if (!token) {
    return { success: false, message: 'Not authenticated' };
  }

  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/verify-biometric`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ sessionToken, faceData, livenessFrames }),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Biometric verification error:', error);
    return { success: false, message: 'Failed to connect to verification service' };
  }
}

// Submit vote
export async function submitVote(sessionToken: string, candidateId: string): Promise<VoteResult> {
  const token = await getAuthToken();
  if (!token) {
    return { success: false, message: 'Not authenticated' };
  }

  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/submit-vote`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ sessionToken, candidateId }),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Vote submission error:', error);
    return { success: false, message: 'Failed to submit vote' };
  }
}

// Get candidates for constituency
export function getCandidates(constituency: string) {
  // In production, this would come from the database
  const allCandidates = [
    {
      id: 'c1',
      name: 'Dr. Arun Mehta',
      party: 'National Progress Party',
      partySymbol: '🌻',
      constituency: 'Mumbai North',
    },
    {
      id: 'c2',
      name: 'Smt. Lakshmi Devi',
      party: 'Democratic Alliance',
      partySymbol: '🪷',
      constituency: 'Mumbai North',
    },
    {
      id: 'c3',
      name: 'Shri Vikram Rao',
      party: 'Citizens United Front',
      partySymbol: '⚖️',
      constituency: 'Mumbai North',
    },
    {
      id: 'c4',
      name: 'None of the Above',
      party: 'NOTA',
      partySymbol: '❌',
      constituency: 'Mumbai North',
    },
  ];

  return allCandidates.filter(c => c.constituency === constituency || c.party === 'NOTA');
}
