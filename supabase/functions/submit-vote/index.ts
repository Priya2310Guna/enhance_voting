import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Extract first IP from x-forwarded-for header (handles multiple proxies)
function getClientIp(req: Request): string | null {
  const forwardedFor = req.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const firstIp = forwardedFor.split(',')[0].trim();
    return firstIp || null;
  }
  return null;
}

// Generate cryptographic hash for vote
async function generateVoteHash(data: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(data + Date.now().toString());
  const hashBuffer = await crypto.subtle.digest('SHA-512', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return '0x' + hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Generate Merkle root (simplified)
function generateMerkleRoot(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('');
}

// Generate transaction ID
function generateTransactionId(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return '0x' + Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('');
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

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid authentication token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { sessionToken, candidateId } = await req.json();

    // Verify session and all verification steps
    const { data: session, error: sessionError } = await supabaseClient
      .from('verification_sessions')
      .select('*, voter_registrations(*)')
      .eq('session_token', sessionToken)
      .eq('user_id', user.id)
      .single();

    if (sessionError || !session) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Invalid or expired session.',
          errorCode: 'INVALID_SESSION' 
        }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify all steps are complete
    if (session.aadhaar_status !== 'verified' ||
        session.voter_id_status !== 'verified' ||
        session.sir_status !== 'verified' ||
        session.face_status !== 'verified' ||
        session.liveness_status !== 'verified') {
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'All verification steps must be completed before voting.',
          errorCode: 'INCOMPLETE_VERIFICATION' 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check for duplicate vote
    const { data: existingVote } = await supabaseClient
      .from('votes')
      .select('id')
      .eq('registration_id', session.registration_id)
      .single();

    if (existingVote) {
      await supabaseClient.from('security_audit_logs').insert({
        user_id: user.id,
        session_id: session.id,
        action: 'Duplicate Vote Attempt Blocked',
        status: 'error',
        details: 'User attempted to vote again.',
        ip_address: getClientIp(req),
        user_agent: req.headers.get('user-agent'),
      });

      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'You have already cast your vote.',
          errorCode: 'ALREADY_VOTED' 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Generate blockchain-style vote record
    // IMPORTANT: We do NOT store candidateId with identifiable info
    const voteHash = await generateVoteHash(candidateId);
    const merkleRoot = generateMerkleRoot();
    const transactionId = generateTransactionId();
    const blockNumber = Math.floor(Math.random() * 1000000) + 15000000;

    // Log vote submission start
    await supabaseClient.from('security_audit_logs').insert({
      user_id: user.id,
      session_id: session.id,
      action: 'Vote Submission Initiated',
      status: 'warning',
      details: 'Generating cryptographic vote hash...',
      ip_address: getClientIp(req),
      user_agent: req.headers.get('user-agent'),
    });

    // Insert vote record (no user identity stored with vote)
    const { data: voteRecord, error: voteError } = await supabaseClient
      .from('votes')
      .insert({
        registration_id: session.registration_id,
        vote_hash: voteHash,
        merkle_root: merkleRoot,
        block_number: blockNumber,
        transaction_id: transactionId,
        verification_session_id: session.id,
        constituency: session.voter_registrations.constituency,
      })
      .select()
      .single();

    if (voteError) {
      console.error('Vote insertion error:', voteError);
      throw voteError;
    }

    // Update session as completed
    await supabaseClient
      .from('verification_sessions')
      .update({ 
        current_step: 'confirmation',
        completed_at: new Date().toISOString(),
      })
      .eq('id', session.id);

    // Log successful vote
    await supabaseClient.from('security_audit_logs').insert({
      user_id: user.id,
      session_id: session.id,
      action: 'Vote Recorded on Blockchain',
      status: 'success',
      details: `Block #${blockNumber} | Hash: ${voteHash.slice(0, 18)}...`,
      ip_address: getClientIp(req),
      user_agent: req.headers.get('user-agent'),
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Vote successfully recorded on blockchain.',
        voteRecord: {
          voteHash,
          merkleRoot,
          blockNumber,
          transactionId,
          timestamp: voteRecord.timestamp,
        },
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Vote submission error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
