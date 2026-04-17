import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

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

// Generate 100 demo voters programmatically (synced with frontend mockGovernmentDb.ts)
function generateMockVoters(): Record<string, any> {
  const voters: Record<string, any> = {};
  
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
  
  // Generate 97 more voters to reach 100 total
  const voterIdLetters = ['AAA', 'BBB', 'CCC', 'DDD', 'EEE', 'FFF', 'GGG', 'HHH', 'III', 'JJJ', 
                          'KKK', 'LLL', 'MMM', 'NNN', 'OOO', 'PPP', 'QQQ', 'RRR', 'SSS', 'TTT'];
  
  for (let i = 0; i < 97; i++) {
    const gender = i % 2 === 0 ? 'male' : 'female';
    const firstName = gender === 'male' 
      ? FIRST_NAMES_MALE[i % FIRST_NAMES_MALE.length]
      : FIRST_NAMES_FEMALE[i % FIRST_NAMES_FEMALE.length];
    const lastName = LAST_NAMES[i % LAST_NAMES.length];
    const constituency = CONSTITUENCIES[i % CONSTITUENCIES.length];
    
    // Generate unique 12-digit Aadhaar (starting from 100000000001)
    const aadhaarNumber = String(100000000001 + i).padStart(12, '0');
    
    // Generate unique Voter ID (3 letters + 7 digits)
    const voterIdNumber = voterIdLetters[i % voterIdLetters.length] + String(1000001 + i).slice(-7);
    
    // Generate birth year between 1960 and 2000
    const birthYear = 1960 + (i % 40);
    const birthMonth = String((i % 12) + 1).padStart(2, '0');
    const birthDay = String((i % 28) + 1).padStart(2, '0');
    const dateOfBirth = `${birthYear}-${birthMonth}-${birthDay}`;
    
    // Get address for constituency
    const addresses = ADDRESSES[constituency.name] || ['Address not available'];
    const address = addresses[i % addresses.length];
    
    // Generate polling station
    const pollingStation = `PS-${constituency.code}-${String((i % 100) + 1).padStart(3, '0')}`;
    
    voters[aadhaarNumber] = {
      aadhaarNumber,
      voterIdNumber,
      name: `${firstName} ${lastName}`,
      dateOfBirth,
      gender,
      constituency: constituency.name,
      pollingStation,
      address: `${address}, ${constituency.state}`,
    };
  }
  
  return voters;
}

// Simulated Government Database (in production, this would be a real API call)
const MOCK_VOTERS: Record<string, any> = generateMockVoters();

// Extract first IP from x-forwarded-for header (handles multiple proxies)
function getClientIp(req: Request): string | null {
  const forwardedFor = req.headers.get('x-forwarded-for');
  if (forwardedFor) {
    // x-forwarded-for can contain multiple IPs: "client, proxy1, proxy2"
    const firstIp = forwardedFor.split(',')[0].trim();
    return firstIp || null;
  }
  return null;
}

// SHA-512 hash function
async function sha512(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-512', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Generate session token
function generateSessionToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('');
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify the JWT and get user
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid authentication token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { aadhaarNumber } = await req.json();

    // Validate format
    if (!/^\d{12}$/.test(aadhaarNumber)) {
      // Log failed attempt
      await supabaseClient.from('security_audit_logs').insert({
        user_id: user.id,
        action: 'Aadhaar Verification Failed',
        status: 'error',
        details: 'Invalid Aadhaar format',
        ip_address: getClientIp(req),
        user_agent: req.headers.get('user-agent'),
      });

      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Invalid Aadhaar format. Must be 12 digits.',
          errorCode: 'INVALID_FORMAT' 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Simulate government database lookup
    const voter = MOCK_VOTERS[aadhaarNumber];

    if (!voter) {
      await supabaseClient.from('security_audit_logs').insert({
        user_id: user.id,
        action: 'Aadhaar Verification Failed',
        status: 'error',
        details: 'Aadhaar not found in government database',
        ip_address: getClientIp(req),
        user_agent: req.headers.get('user-agent'),
      });

      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Aadhaar number not found in government database.',
          errorCode: 'NOT_FOUND' 
        }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Hash the Aadhaar number (never store raw)
    const aadhaarHash = await sha512(aadhaarNumber);
    const voterIdHash = await sha512(voter.voterIdNumber);

    // Check if already registered
    const { data: existingReg } = await supabaseClient
      .from('voter_registrations')
      .select('id')
      .eq('aadhaar_hash', aadhaarHash)
      .single();

    let registrationId: string;

    if (existingReg) {
      registrationId = existingReg.id;
      // Update existing registration
      await supabaseClient
        .from('voter_registrations')
        .update({ aadhaar_verified: true })
        .eq('id', registrationId);
    } else {
      // Create new registration
      const { data: newReg, error: regError } = await supabaseClient
        .from('voter_registrations')
        .insert({
          user_id: user.id,
          aadhaar_hash: aadhaarHash,
          voter_id_hash: voterIdHash,
          name: voter.name,
          date_of_birth: voter.dateOfBirth,
          gender: voter.gender,
          constituency: voter.constituency,
          polling_station: voter.pollingStation,
          address_encrypted: voter.address, // In production, encrypt with AES-256
          aadhaar_verified: true,
        })
        .select()
        .single();

      if (regError) throw regError;
      registrationId = newReg.id;
    }

    // Create verification session
    const sessionToken = generateSessionToken();
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    const { data: session, error: sessionError } = await supabaseClient
      .from('verification_sessions')
      .insert({
        user_id: user.id,
        registration_id: registrationId,
        session_token: sessionToken,
        current_step: 'voter-id',
        aadhaar_status: 'verified',
        expires_at: expiresAt.toISOString(),
        ip_address: getClientIp(req),
        user_agent: req.headers.get('user-agent'),
      })
      .select()
      .single();

    if (sessionError) throw sessionError;

    // Log successful verification
    await supabaseClient.from('security_audit_logs').insert({
      user_id: user.id,
      session_id: session.id,
      action: 'Aadhaar Verified',
      status: 'success',
      details: `Identity confirmed: ${voter.name}`,
      ip_address: getClientIp(req),
      user_agent: req.headers.get('user-agent'),
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Aadhaar verified successfully.',
        data: {
          name: voter.name,
          constituency: voter.constituency,
          pollingStation: voter.pollingStation,
          dateOfBirth: voter.dateOfBirth,
          gender: voter.gender,
        },
        sessionToken: sessionToken,
        sessionId: session.id,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Aadhaar verification error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
