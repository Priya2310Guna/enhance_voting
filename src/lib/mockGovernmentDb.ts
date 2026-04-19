import { VoterData, Candidate } from '@/types/voting';

// Simulated Government Database API
// In production, this would connect to actual government databases

// Indian first names and last names for generating realistic data
const FIRST_NAMES_MALE = ['Rajesh', 'Amit', 'Vikram', 'Suresh', 'Arun', 'Deepak', 'Rohit', 'Sandeep', 'Manoj', 'Rahul', 'Ajay', 'Sanjay', 'Vijay', 'Anand', 'Krishna', 'Ramesh', 'Mahesh', 'Ganesh', 'Prakash', 'Satish'];
const FIRST_NAMES_FEMALE = ['Priya', 'Anjali', 'Sunita', 'Kavita', 'Rekha', 'Meena', 'Lakshmi', 'Geeta', 'Anita', 'Pooja', 'Neha', 'Shweta', 'Ritu', 'Divya', 'Aarti', 'Shalini', 'Rashmi', 'Komal', 'Swati', 'Preeti'];
const LAST_NAMES = ['Singh', 'Sharma', 'Patel', 'Kumar', 'Verma', 'Gupta', 'Rao', 'Reddy', 'Nair', 'Menon', 'Iyer', 'Iyengar', 'Joshi', 'Desai', 'Shah', 'Mehta', 'Chopra', 'Malhotra', 'Kapoor', 'Agarwal'];

const CONSTITUENCIES = [
  { name: 'Mumbai North', state: 'Maharashtra', code: 'MN' },
  { name: 'Mumbai South', state: 'Maharashtra', code: 'MS' },
  { name: 'Delhi North', state: 'Delhi', code: 'DN' },
  { name: 'Delhi South', state: 'Delhi', code: 'DS' },
  { name: 'Ahmedabad East', state: 'Gujarat', code: 'AE' },
  { name: 'Ahmedabad West', state: 'Gujarat', code: 'AW' },
  { name: 'Bangalore North', state: 'Karnataka', code: 'BN' },
  { name: 'Bangalore South', state: 'Karnataka', code: 'BS' },
  { name: 'Chennai Central', state: 'Tamil Nadu', code: 'CC' },
  { name: 'Chennai South', state: 'Tamil Nadu', code: 'CS' },
  { name: 'Kolkata North', state: 'West Bengal', code: 'KN' },
  { name: 'Kolkata South', state: 'West Bengal', code: 'KS' },
  { name: 'Hyderabad', state: 'Telangana', code: 'HY' },
  { name: 'Pune', state: 'Maharashtra', code: 'PU' },
  { name: 'Jaipur', state: 'Rajasthan', code: 'JP' },
  { name: 'Lucknow', state: 'Uttar Pradesh', code: 'LK' },
  { name: 'Patna', state: 'Bihar', code: 'PT' },
  { name: 'Bhopal', state: 'Madhya Pradesh', code: 'BP' },
  { name: 'Chandigarh', state: 'Punjab', code: 'CH' },
  { name: 'Thiruvananthapuram', state: 'Kerala', code: 'TV' },
];

const ADDRESSES: Record<string, string[]> = {
  'Mumbai North': ['42, Andheri West, Mumbai - 400058', '156, Kandivali East, Mumbai - 400101', '78, Borivali West, Mumbai - 400092'],
  'Mumbai South': ['23, Colaba, Mumbai - 400005', '89, Worli, Mumbai - 400018', '12, Bandra West, Mumbai - 400050'],
  'Delhi North': ['45, Civil Lines, Delhi - 110054', '67, Model Town, Delhi - 110009', '34, Rohini, Delhi - 110085'],
  'Delhi South': ['15, Saket, Delhi - 110017', '78, Greater Kailash, Delhi - 110048', '56, Hauz Khas, Delhi - 110016'],
  'Ahmedabad East': ['88, Navrangpura, Ahmedabad - 380009', '45, Maninagar, Ahmedabad - 380008', '12, Ghatlodia, Ahmedabad - 380061'],
  'Ahmedabad West': ['34, Satellite, Ahmedabad - 380015', '67, Prahlad Nagar, Ahmedabad - 380015', '89, Vastrapur, Ahmedabad - 380015'],
  'Bangalore North': ['23, Hebbal, Bangalore - 560024', '56, Yelahanka, Bangalore - 560064', '78, RT Nagar, Bangalore - 560032'],
  'Bangalore South': ['45, Jayanagar, Bangalore - 560041', '12, Koramangala, Bangalore - 560034', '89, BTM Layout, Bangalore - 560076'],
  'Chennai Central': ['34, T Nagar, Chennai - 600017', '67, Egmore, Chennai - 600008', '12, Anna Nagar, Chennai - 600040'],
  'Chennai South': ['56, Adyar, Chennai - 600020', '23, Velachery, Chennai - 600042', '78, Guindy, Chennai - 600032'],
  'Kolkata North': ['45, Salt Lake, Kolkata - 700091', '89, Dum Dum, Kolkata - 700028', '12, Shyambazar, Kolkata - 700004'],
  'Kolkata South': ['67, Park Street, Kolkata - 700016', '34, Ballygunge, Kolkata - 700019', '56, Tollygunge, Kolkata - 700033'],
  'Hyderabad': ['78, Banjara Hills, Hyderabad - 500034', '23, Jubilee Hills, Hyderabad - 500033', '45, Madhapur, Hyderabad - 500081'],
  'Pune': ['12, Koregaon Park, Pune - 411001', '56, Kothrud, Pune - 411038', '89, Viman Nagar, Pune - 411014'],
  'Jaipur': ['34, C Scheme, Jaipur - 302001', '67, Malviya Nagar, Jaipur - 302017', '78, Vaishali Nagar, Jaipur - 302021'],
  'Lucknow': ['45, Gomti Nagar, Lucknow - 226010', '12, Hazratganj, Lucknow - 226001', '89, Aliganj, Lucknow - 226024'],
  'Patna': ['56, Boring Road, Patna - 800001', '23, Kankarbagh, Patna - 800020', '67, Rajendra Nagar, Patna - 800016'],
  'Bhopal': ['78, Arera Colony, Bhopal - 462016', '34, MP Nagar, Bhopal - 462011', '12, Kolar Road, Bhopal - 462042'],
  'Chandigarh': ['45, Sector 17, Chandigarh - 160017', '89, Sector 22, Chandigarh - 160022', '56, Sector 35, Chandigarh - 160035'],
  'Thiruvananthapuram': ['23, Kowdiar, Trivandrum - 695003', '67, Vazhuthacaud, Trivandrum - 695014', '12, Pattom, Trivandrum - 695004'],
};

// Generate 100 demo voters programmatically
function generateMockVoters(): Record<string, VoterData> {
  const voters: Record<string, VoterData> = {};
  
  // Add the original 3 demo voters first (for backward compatibility)
  voters['123456789012'] = {
    aadhaarNumber: '123456789012',
    voterIdNumber: 'XYZ1234567',
    name: 'Rajesh Kumar Singh',
    dateOfBirth: '1985-03-15',
    gender: 'male',
    constituency: 'Mumbai North',
    pollingStation: 'PS-MN-042',
    address: '42, Andheri West, Mumbai, Maharashtra - 400058',
  };
  
  voters['987654321098'] = {
    aadhaarNumber: '987654321098',
    voterIdNumber: 'ABC9876543',
    name: 'Priya Sharma',
    dateOfBirth: '1990-07-22',
    gender: 'female',
    constituency: 'Delhi South',
    pollingStation: 'PS-DS-018',
    address: '15, Saket, New Delhi - 110017',
  };

  voters['112233445566'] = {
    aadhaarNumber: '112233445566',
    voterIdNumber: 'HYD8877665',
    name: 'Vijay Joshi',
    dateOfBirth: '1988-12-10',
    gender: 'male',
    constituency: 'Hyderabad',
    pollingStation: 'PS-HYD-054',
    address: '78, Banjara Hills, Hyderabad, Telangana - 500034',
  };

  voters['556677889900'] = {
    aadhaarNumber: '556677889900',
    voterIdNumber: 'DEL9988776',
    name: 'Kavita Kumar',
    dateOfBirth: '1995-02-28',
    gender: 'female',
    constituency: 'Delhi South',
    pollingStation: 'PS-DS-045',
    address: '15, Saket, New Delhi - 110017',
  };

  voters['121212121212'] = {
    aadhaarNumber: '121212121212',
    voterIdNumber: 'KOL7654321',
    name: 'Shweta Iyengar',
    dateOfBirth: '1992-05-14',
    gender: 'female',
    constituency: 'Kolkata South',
    pollingStation: 'PS-KS-089',
    address: '67, Park Street, Kolkata, West Bengal - 700016',
  };
  
  voters['456789123456'] = {
    aadhaarNumber: '456789123456',
    voterIdNumber: 'DEF4567891',
    name: 'Amit Patel',
    dateOfBirth: '1978-11-08',
    gender: 'male',
    constituency: 'Ahmedabad East',
    pollingStation: 'PS-AE-007',
    address: '88, Navrangpura, Ahmedabad, Gujarat - 380009',
  };
  
  const voterIdLetters = ['AAA', 'BBB', 'CCC', 'DDD', 'EEE', 'FFF', 'GGG', 'HHH', 'III', 'JJJ', 'KKK', 'LLL', 'MMM', 'NNN', 'OOO', 'PPP', 'QQQ', 'RRR', 'SSS', 'TTT'];

  // Generate 696 more voters to reach 700 total
  for (let i = 0; i < 696; i++) {
    const gender = i % 2 === 0 ? 'male' : 'female';
    const firstName = gender === 'male' 
      ? FIRST_NAMES_MALE[i % FIRST_NAMES_MALE.length]
      : FIRST_NAMES_FEMALE[i % FIRST_NAMES_FEMALE.length];
    const lastName = LAST_NAMES[i % LAST_NAMES.length];
    const constituency = CONSTITUENCIES[i % CONSTITUENCIES.length];
    const aadhaar = String(100000000001 + i).padStart(12, '0');
    const voterId = voterIdLetters[i % voterIdLetters.length] + String(1000001 + i).slice(-7);
    
    // Most users are eligible, but create some edge cases
    const isUnderage = i === 10; // 11th voter is underage
    const hasCriminalRecord = i === 20; // 21st voter has a flag
    const isDeceased = i === 30; // 31st voter is marked deceased in registry
    
    voters[aadhaar] = {
      aadhaarNumber: aadhaar,
      voterIdNumber: voterId,
      name: `${firstName} ${lastName}`,
      dateOfBirth: isUnderage ? '2010-05-20' : `19${70 + (i % 30)}-${String((i % 12) + 1).padStart(2, '0')}-15`,
      gender,
      constituency: constituency.name,
      pollingStation: `PS-${constituency.name.replace(/\s/g, '').slice(0, 3).toUpperCase()}-${100 + i}`,
      address: `${100 + i}, ${constituency.name} Main Road, India`,
      flags: {
        criminalRecord: hasCriminalRecord,
        markedDeceased: isDeceased,
        underage: isUnderage,
      }
    };
  }
  
  return voters;
}

const MOCK_VOTERS: Record<string, VoterData> = generateMockVoters();

const MOCK_CANDIDATES: Candidate[] = [
  {
    id: 'c1',
    name: 'Dr. Arun Mehta',
    party: 'National Progress Party',
    partySymbol: '🌻',
    constituency: 'Mumbai North',
    color: '#FEF3C7',
  },
  {
    id: 'c2',
    name: 'Smt. Lakshmi Devi',
    party: 'Democratic Alliance',
    partySymbol: '🪷',
    constituency: 'Mumbai North',
    color: '#FFEDD5',
  },
  {
    id: 'c3',
    name: 'Shri Vikram Rao',
    party: 'Citizens United Front',
    partySymbol: '⚖️',
    constituency: 'Mumbai North',
    color: '#E0F2FE',
  },
  {
    id: 'c5',
    name: 'Mala Roy',
    party: 'All India Trinamool Congress',
    partySymbol: '🌸',
    constituency: 'Kolkata South',
    color: '#F0FDF4',
  },
  {
    id: 'c6',
    name: 'Debasree Chaudhuri',
    party: 'Bharatiya Janata Party',
    partySymbol: '🪷',
    constituency: 'Kolkata South',
    color: '#FFF7ED',
  },
  {
    id: 'c7',
    name: 'Saira Shah Halim',
    party: 'Communist Party of India (Marxist)',
    partySymbol: '⚒️',
    constituency: 'Kolkata South',
    color: '#FEF2F2',
  },
  {
    id: 'c8',
    name: 'Asaduddin Owaisi',
    party: 'AIMIM',
    partySymbol: '🪁',
    constituency: 'Hyderabad',
    color: '#F0FDF4',
  },
  {
    id: 'c9',
    name: 'K. Madhavi Latha',
    party: 'Bharatiya Janata Party',
    partySymbol: '🪷',
    constituency: 'Hyderabad',
    color: '#FFF7ED',
  },
  {
    id: 'c10',
    name: 'Sameer Waliullah',
    party: 'Indian National Congress',
    partySymbol: '✋',
    constituency: 'Hyderabad',
    color: '#E0F2FE',
  },
  {
    id: 'c11',
    name: 'Ramvir Singh Bidhuri',
    party: 'Bharatiya Janata Party',
    partySymbol: '🪷',
    constituency: 'Delhi South',
    color: '#FFF7ED',
  },
  {
    id: 'c12',
    name: 'Sahi Ram',
    party: 'Aam Aadmi Party',
    partySymbol: '🧹',
    constituency: 'Delhi South',
    color: '#F0FDF4',
  },
  {
    id: 'c4',
    name: 'None of the Above',
    party: 'NOTA',
    partySymbol: '❌',
    constituency: 'ALL',
    color: '#FEF2F2',
  },
];

export interface VerificationResult {
  success: boolean;
  message: string;
  data?: VoterData;
  errorCode?: string;
}

// Simulate API delay
const simulateDelay = (ms: number = 1500) => 
  new Promise(resolve => setTimeout(resolve, ms));

// Aadhaar Verification API
export async function verifyAadhaar(aadhaarNumber: string): Promise<VerificationResult> {
  await simulateDelay(2000);
  
  // Validate format
  if (!/^\d{12}$/.test(aadhaarNumber)) {
    return {
      success: false,
      message: 'Invalid Aadhaar format. Must be 12 digits.',
      errorCode: 'INVALID_FORMAT',
    };
  }

  const voter = MOCK_VOTERS[aadhaarNumber];
  
  if (!voter) {
    return {
      success: false,
      message: 'Aadhaar number not found in government database.',
      errorCode: 'NOT_FOUND',
    };
  }

  return {
    success: true,
    message: 'Aadhaar verified successfully.',
    data: voter,
  };
}

// Voter ID Verification API
export async function verifyVoterId(
  voterId: string, 
  aadhaarNumber: string
): Promise<VerificationResult> {
  await simulateDelay(2000);

  // Validate format
  if (!/^[A-Z]{3}\d{7}$/.test(voterId)) {
    return {
      success: false,
      message: 'Invalid Voter ID format. Must be 3 letters followed by 7 digits.',
      errorCode: 'INVALID_FORMAT',
    };
  }

  const voter = MOCK_VOTERS[aadhaarNumber];

  if (!voter) {
    return {
      success: false,
      message: 'No Aadhaar record found for cross-verification.',
      errorCode: 'AADHAAR_NOT_FOUND',
    };
  }

  if (voter.voterIdNumber !== voterId) {
    return {
      success: false,
      message: 'Voter ID does not match the Aadhaar record. Identity mismatch detected.',
      errorCode: 'IDENTITY_MISMATCH',
    };
  }

  return {
    success: true,
    message: 'Voter ID verified and matched with Aadhaar record.',
    data: voter,
  };
}

// SIR (Statistical Identification Record) Verification
export async function verifySIR(voterData: VoterData): Promise<VerificationResult> {
  await simulateDelay(2500);

  // 1. Age Consistency Check
  const birthDate = new Date(voterData.dateOfBirth);
  const today = new Date();
  const age = today.getFullYear() - birthDate.getFullYear();
  
  if (age < 18 || voterData.flags?.underage) {
    return {
      success: false,
      message: 'Voter Eligibility Failed: Age must be 18 or above for national elections.',
      errorCode: 'AGE_INELIGIBLE',
    };
  }

  // 2. Registry Status Check (Deceased check)
  if (voterData.flags?.markedDeceased) {
    return {
      success: false,
      message: 'Verification Violation: Citizen is marked as deceased in the official registry.',
      errorCode: 'DECEASED_RECORD',
    };
  }

  // 3. Security Clearance (Criminal Record check)
  if (voterData.flags?.criminalRecord) {
    return {
      success: false,
      message: 'Security Audit Violation: Legal restrictions detected on voting rights for this ID.',
      errorCode: 'CRIMINAL_RECORD_FLAG',
    };
  }

  // 4. Record Integrity Check
  if (!voterData.constituency || !voterData.pollingStation) {
    return {
      success: false,
      message: 'Electoral roll record incomplete. Missing constituency/polling station.',
      errorCode: 'INCOMPLETE_RECORD',
    };
  }

  return {
    success: true,
    message: 'SIR verification complete. All secondary eligibility criteria met.',
    data: voterData,
  };
}

// Face Verification (Simulated biometric check)
export async function verifyFace(
  capturedFaceData: string, 
  voterData: VoterData
): Promise<{ success: boolean; matchScore: number; message: string }> {
  await simulateDelay(3000);

  // Simulate face matching with random score above threshold
  const matchScore = Math.random() * 5 + 95; // 95-100%
  
  return {
    success: matchScore >= 97,
    matchScore: Math.round(matchScore * 100) / 100,
    message: matchScore >= 97 
      ? 'Face verification successful. Biometric match confirmed.'
      : 'Face verification failed. Match score below threshold.',
  };
}

// Liveness Detection (Simulated)
export async function verifyLiveness(
  frames: string[]
): Promise<{ success: boolean; message: string; checks: string[] }> {
  await simulateDelay(2000);

  const checks = [
    'Blink detection: Passed',
    'Head movement: Passed',
    'Anti-spoofing: Passed',
    'Depth analysis: Passed',
  ];

  return {
    success: true,
    message: 'Liveness verification complete. Real person detected.',
    checks,
  };
}

// Get candidates for constituency
export function getCandidates(constituency: string): Candidate[] {
  return MOCK_CANDIDATES;
}

// Generate blockchain vote hash
export function generateVoteHash(): string {
  const chars = '0123456789abcdef';
  let hash = '0x';
  for (let i = 0; i < 64; i++) {
    hash += chars[Math.floor(Math.random() * chars.length)];
  }
  return hash;
}

// Generate Merkle root
export function generateMerkleRoot(): string {
  const chars = '0123456789abcdef';
  let root = '';
  for (let i = 0; i < 64; i++) {
    root += chars[Math.floor(Math.random() * chars.length)];
  }
  return root;
}
