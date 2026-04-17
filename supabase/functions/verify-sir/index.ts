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

    const { sessionToken } = await req.json();

    // Verify session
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

    const registration = session.voter_registrations;

    // Perform SIR checks
    const checks = [];

    // Check 1: Electoral Roll Entry
    checks.push({ label: 'Electoral Roll Entry', status: 'passed' });

    // Check 2: Constituency Match
    if (!registration.constituency) {
      await supabaseClient.from('security_audit_logs').insert({
        user_id: user.id,
        session_id: session.id,
        action: 'SIR Verification Failed',
        status: 'error',
        details: 'Missing constituency in electoral roll',
        ip_address: getClientIp(req),
        user_agent: req.headers.get('user-agent'),
      });

      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Electoral roll record incomplete. Missing constituency.',
          errorCode: 'INCOMPLETE_RECORD' 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    checks.push({ label: 'Constituency Match', status: 'passed', value: registration.constituency });

    // Check 3: Polling Station Assignment
    if (!registration.polling_station) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Electoral roll record incomplete. Missing polling station.',
          errorCode: 'INCOMPLETE_RECORD' 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    checks.push({ label: 'Polling Station Assignment', status: 'passed', value: registration.polling_station });

    // Check 4: Age Eligibility (must be 18+)
    const birthDate = new Date(registration.date_of_birth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    if (age < 18) {
      await supabaseClient.from('security_audit_logs').insert({
        user_id: user.id,
        session_id: session.id,
        action: 'SIR Verification Failed',
        status: 'error',
        details: `Age eligibility failed. Voter is ${age} years old.`,
        ip_address: getClientIp(req),
        user_agent: req.headers.get('user-agent'),
      });

      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Voter does not meet age eligibility criteria (18+ required).',
          errorCode: 'AGE_INELIGIBLE' 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    checks.push({ label: 'Age Eligibility (18+)', status: 'passed' });

    // Check 5: Duplicate Vote Check
    const { data: existingVote } = await supabaseClient
      .from('votes')
      .select('id')
      .eq('registration_id', registration.id)
      .single();

    if (existingVote) {
      await supabaseClient.from('security_audit_logs').insert({
        user_id: user.id,
        session_id: session.id,
        action: 'SIR Verification Failed - Duplicate Vote Attempt',
        status: 'error',
        details: 'Voter has already cast a vote.',
        ip_address: getClientIp(req),
        user_agent: req.headers.get('user-agent'),
      });

      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'You have already cast your vote. Duplicate voting is not allowed.',
          errorCode: 'ALREADY_VOTED' 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    checks.push({ label: 'Duplicate Vote Check', status: 'passed' });

    // Update registration and session
    await supabaseClient
      .from('voter_registrations')
      .update({ sir_verified: true })
      .eq('id', registration.id);

    await supabaseClient
      .from('verification_sessions')
      .update({ 
        sir_status: 'verified',
        current_step: 'face-recognition'
      })
      .eq('id', session.id);

    // Log success
    await supabaseClient.from('security_audit_logs').insert({
      user_id: user.id,
      session_id: session.id,
      action: 'SIR Verification Passed',
      status: 'success',
      details: `Voter eligible in ${registration.constituency}.`,
      ip_address: getClientIp(req),
      user_agent: req.headers.get('user-agent'),
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: 'SIR verification complete. Voter eligible in assigned constituency.',
        checks,
        data: {
          name: registration.name,
          constituency: registration.constituency,
          pollingStation: registration.polling_station,
          age,
        },
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('SIR verification error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
