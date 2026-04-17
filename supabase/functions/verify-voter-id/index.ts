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

// SHA-512 hash function
async function sha512(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-512', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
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

    const { voterId, sessionToken } = await req.json();

    // Validate format (3 letters + 7 digits)
    if (!/^[A-Z]{3}\d{7}$/.test(voterId)) {
      await supabaseClient.from('security_audit_logs').insert({
        user_id: user.id,
        action: 'Voter ID Verification Failed',
        status: 'error',
        details: 'Invalid Voter ID format',
        ip_address: getClientIp(req),
        user_agent: req.headers.get('user-agent'),
      });

      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Invalid Voter ID format. Must be 3 letters followed by 7 digits.',
          errorCode: 'INVALID_FORMAT' 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify session token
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
          message: 'Invalid or expired session. Please restart verification.',
          errorCode: 'INVALID_SESSION' 
        }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check session expiry
    if (new Date(session.expires_at) < new Date()) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Session expired. Please restart verification.',
          errorCode: 'SESSION_EXPIRED' 
        }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Hash voter ID and compare with stored hash
    const voterIdHash = await sha512(voterId);
    
    if (session.voter_registrations.voter_id_hash !== voterIdHash) {
      await supabaseClient.from('security_audit_logs').insert({
        user_id: user.id,
        session_id: session.id,
        action: 'Voter ID Verification Failed',
        status: 'error',
        details: 'Voter ID does not match Aadhaar record. Identity mismatch detected.',
        ip_address: getClientIp(req),
        user_agent: req.headers.get('user-agent'),
      });

      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Voter ID does not match the Aadhaar record. Identity mismatch detected.',
          errorCode: 'IDENTITY_MISMATCH' 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Update registration and session
    await supabaseClient
      .from('voter_registrations')
      .update({ voter_id_verified: true })
      .eq('id', session.registration_id);

    await supabaseClient
      .from('verification_sessions')
      .update({ 
        voter_id_status: 'verified',
        current_step: 'sir-verification'
      })
      .eq('id', session.id);

    // Log success
    await supabaseClient.from('security_audit_logs').insert({
      user_id: user.id,
      session_id: session.id,
      action: 'Voter ID Verified',
      status: 'success',
      details: 'Cross-verification successful. Identity match confirmed.',
      ip_address: getClientIp(req),
      user_agent: req.headers.get('user-agent'),
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Voter ID verified and matched with Aadhaar record.',
        data: {
          name: session.voter_registrations.name,
          constituency: session.voter_registrations.constituency,
          pollingStation: session.voter_registrations.polling_station,
        },
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Voter ID verification error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
