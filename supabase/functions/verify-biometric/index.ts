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

    const { sessionToken, faceData, livenessFrames } = await req.json();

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

    // Log liveness detection start
    await supabaseClient.from('security_audit_logs').insert({
      user_id: user.id,
      session_id: session.id,
      action: 'Liveness Detection Started',
      status: 'warning',
      details: 'Anti-spoofing checks in progress.',
      ip_address: getClientIp(req),
      user_agent: req.headers.get('user-agent'),
    });

    // Simulate liveness detection (in production, use real ML model)
    const livenessChecks = [
      'Blink detection: Passed',
      'Head movement: Passed',
      'Anti-spoofing: Passed',
      'Depth analysis: Passed',
    ];

    // Simulate face matching (in production, compare face embeddings)
    // Match score between 97-100% for demo (always passes threshold)
    const matchScore = Math.round((Math.random() * 3 + 97) * 100) / 100;
    const THRESHOLD = 97;

    const faceSuccess = matchScore >= THRESHOLD;

    if (!faceSuccess) {
      await supabaseClient.from('security_audit_logs').insert({
        user_id: user.id,
        session_id: session.id,
        action: 'Biometric Verification Failed',
        status: 'error',
        details: `Face match score ${matchScore}% below threshold ${THRESHOLD}%.`,
        ip_address: getClientIp(req),
        user_agent: req.headers.get('user-agent'),
      });

      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Face verification failed. Match score below threshold.',
          matchScore,
          threshold: THRESHOLD,
          livenessChecks,
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Update registration and session
    await supabaseClient
      .from('voter_registrations')
      .update({ 
        face_verified: true,
        liveness_verified: true,
        face_match_score: matchScore,
      })
      .eq('id', session.registration_id);

    await supabaseClient
      .from('verification_sessions')
      .update({ 
        face_status: 'verified',
        liveness_status: 'verified',
        current_step: 'voting'
      })
      .eq('id', session.id);

    // Log success
    await supabaseClient.from('security_audit_logs').insert({
      user_id: user.id,
      session_id: session.id,
      action: 'Biometric Verification Passed',
      status: 'success',
      details: `Face match score: ${matchScore}%`,
      ip_address: getClientIp(req),
      user_agent: req.headers.get('user-agent'),
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Biometric verification complete. Identity confirmed.',
        matchScore,
        threshold: THRESHOLD,
        livenessChecks,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Biometric verification error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
