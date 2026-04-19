export interface VoterData {
  aadhaarNumber: string;
  voterIdNumber: string;
  name: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  constituency: string;
  pollingStation: string;
  address: string;
  flags?: {
    criminalRecord?: boolean;
    markedDeceased?: boolean;
    underage?: boolean;
  };
}

export interface VerificationStatus {
  aadhaar: 'pending' | 'verifying' | 'verified' | 'failed';
  voterId: 'pending' | 'verifying' | 'verified' | 'failed';
  sir: 'pending' | 'verifying' | 'verified' | 'failed';
  face: 'pending' | 'verifying' | 'verified' | 'failed';
  liveness: 'pending' | 'verifying' | 'verified' | 'failed';
}

export interface Candidate {
  id: string;
  name: string;
  party: string;
  partySymbol: string;
  constituency: string;
  color?: string;
}

export interface VoteRecord {
  voteHash: string;
  timestamp: string;
  blockNumber: number;
  merkleRoot: string;
  transactionId: string;
}

export type VerificationStep = 
  | 'welcome' 
  | 'aadhaar' 
  | 'voter-id' 
  | 'sir-verification'
  | 'face-recognition' 
  | 'voting' 
  | 'confirmation';

export interface SecurityLog {
  id: string;
  timestamp: string;
  action: string;
  status: 'success' | 'warning' | 'error';
  details: string;
  ipAddress?: string;
}
