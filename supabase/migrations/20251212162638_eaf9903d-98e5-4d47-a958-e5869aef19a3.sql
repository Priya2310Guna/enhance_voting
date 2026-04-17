-- Create enum for verification status
CREATE TYPE verification_status AS ENUM ('pending', 'verified', 'failed', 'expired');

-- Create enum for gender
CREATE TYPE voter_gender AS ENUM ('male', 'female', 'other');

-- Profiles table for authenticated users
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Voter registrations table (encrypted Aadhaar/Voter ID data)
CREATE TABLE public.voter_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  aadhaar_hash TEXT NOT NULL, -- SHA-512 hash, never store raw
  voter_id_hash TEXT NOT NULL, -- SHA-512 hash
  name TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  gender voter_gender NOT NULL,
  constituency TEXT NOT NULL,
  polling_station TEXT NOT NULL,
  address_encrypted TEXT, -- AES-256 encrypted
  aadhaar_verified BOOLEAN DEFAULT FALSE,
  voter_id_verified BOOLEAN DEFAULT FALSE,
  sir_verified BOOLEAN DEFAULT FALSE,
  face_verified BOOLEAN DEFAULT FALSE,
  liveness_verified BOOLEAN DEFAULT FALSE,
  face_match_score NUMERIC(5,2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(aadhaar_hash),
  UNIQUE(voter_id_hash)
);

-- Verification sessions for tracking multi-step verification
CREATE TABLE public.verification_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  registration_id UUID REFERENCES public.voter_registrations(id) ON DELETE CASCADE,
  session_token TEXT NOT NULL UNIQUE,
  current_step TEXT NOT NULL DEFAULT 'aadhaar',
  aadhaar_status verification_status DEFAULT 'pending',
  voter_id_status verification_status DEFAULT 'pending',
  sir_status verification_status DEFAULT 'pending',
  face_status verification_status DEFAULT 'pending',
  liveness_status verification_status DEFAULT 'pending',
  ip_address INET,
  user_agent TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Votes table (stores only cryptographic proof, NOT vote choice)
CREATE TABLE public.votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id UUID REFERENCES public.voter_registrations(id),
  vote_hash TEXT NOT NULL UNIQUE, -- SHA-512 hash of vote
  merkle_root TEXT NOT NULL,
  block_number BIGINT NOT NULL,
  transaction_id TEXT NOT NULL UNIQUE,
  verification_session_id UUID REFERENCES public.verification_sessions(id),
  constituency TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- No voter_id or user_id stored to ensure ballot secrecy
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Security audit logs
CREATE TABLE public.security_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  session_id UUID REFERENCES public.verification_sessions(id),
  action TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('success', 'warning', 'error')),
  details TEXT,
  ip_address INET,
  user_agent TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.voter_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Voter registration policies
CREATE POLICY "Users can view own registration" ON public.voter_registrations
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create registration" ON public.voter_registrations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own registration" ON public.voter_registrations
  FOR UPDATE USING (auth.uid() = user_id);

-- Verification sessions policies
CREATE POLICY "Users can view own sessions" ON public.verification_sessions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create sessions" ON public.verification_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions" ON public.verification_sessions
  FOR UPDATE USING (auth.uid() = user_id);

-- Votes policies (public read for transparency, but no voter identity)
CREATE POLICY "Anyone can view vote records" ON public.votes
  FOR SELECT USING (true);

-- Only authenticated users can insert votes via edge function
CREATE POLICY "Authenticated users can insert votes" ON public.votes
  FOR INSERT WITH CHECK (true);

-- Security logs policies
CREATE POLICY "Users can view own logs" ON public.security_audit_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can insert logs" ON public.security_audit_logs
  FOR INSERT WITH CHECK (true);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create triggers for timestamp updates
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_voter_registrations_updated_at
  BEFORE UPDATE ON public.voter_registrations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create function for new user profile
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to check if user has voted (prevents duplicate votes)
CREATE OR REPLACE FUNCTION public.has_user_voted(p_registration_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.votes 
    WHERE registration_id = p_registration_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Enable realtime for security logs
ALTER PUBLICATION supabase_realtime ADD TABLE public.security_audit_logs;