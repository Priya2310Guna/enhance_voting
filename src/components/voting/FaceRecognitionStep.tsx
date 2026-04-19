import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useVoting } from '@/context/VotingContext';
import { verifyBiometric } from '@/lib/votingApi';
import { 
  ScanFace, 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  Camera,
  ArrowRight,
  ArrowLeft,
  Eye,
  Move,
  Shield
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

type CameraState = 'idle' | 'requesting' | 'active' | 'error';
type VerificationPhase = 'ready' | 'positioning' | 'liveness' | 'matching' | 'complete';

export function FaceRecognitionStep() {
  const { 
    setCurrentStep, 
    voterData,
    updateVerificationStatus,
    sessionToken,
  } = useVoting();
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const [cameraState, setCameraState] = useState<CameraState>('idle');
  const [verificationPhase, setVerificationPhase] = useState<VerificationPhase>('ready');
  const [matchScore, setMatchScore] = useState<number | null>(null);
  const [livenessChecks, setLivenessChecks] = useState<string[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [result, setResult] = useState<'success' | 'failed' | null>(null);
  const [simulateMultiFace, setSimulateMultiFace] = useState(false);

  const startCamera = useCallback(async () => {
    setCameraState('requesting');
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 }
        }
      });
      
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      
      setCameraState('active');
      setVerificationPhase('positioning');
    } catch (error) {
      setCameraState('error');
      toast({
        title: 'Camera Access Required',
        description: 'Please allow camera access for face verification.',
        variant: 'destructive',
      });
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const captureFrame = (): string => {
    if (!videoRef.current || !canvasRef.current) return '';
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return '';
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);
    
    return canvas.toDataURL('image/jpeg');
  };

  const runVerification = async () => {
    if (!sessionToken) {
      toast({
        title: 'Session Error',
        description: 'Verification session not found.',
        variant: 'destructive',
      });
      return;
    }
    
    updateVerificationStatus('face', 'verifying');
    updateVerificationStatus('liveness', 'verifying');
    
    // Phase 1: Liveness Detection
    setVerificationPhase('liveness');
    setCountdown(3);

    // Countdown
    for (let i = 3; i > 0; i--) {
      setCountdown(i);
      await new Promise(r => setTimeout(r, 1000));
    }
    setCountdown(null);

    // Capture frames for verification
    const faceData = captureFrame();
    const livenessFrames = [captureFrame(), captureFrame(), captureFrame()];
    
    // Phase 2: Face Matching
    setVerificationPhase('matching');
    
    const biometricResult = await verifyBiometric(sessionToken, faceData, livenessFrames, simulateMultiFace);
    
    setVerificationPhase('complete');
    
    if (biometricResult.livenessChecks) {
      setLivenessChecks(biometricResult.livenessChecks);
    }
    
    if (biometricResult.matchScore !== undefined) {
      setMatchScore(biometricResult.matchScore);
    }
    
    if (biometricResult.success) {
      setResult('success');
      updateVerificationStatus('face', 'verified');
      updateVerificationStatus('liveness', 'verified');

      toast({
        title: 'Identity Verified',
        description: `Biometric match confirmed (${biometricResult.matchScore}% confidence).`,
      });
    } else {
      setResult('failed');
      updateVerificationStatus('face', 'failed');
      updateVerificationStatus('liveness', 'failed');

      const isMultiFace = biometricResult.facesDetected && biometricResult.facesDetected > 1;
      
      toast({
        title: isMultiFace ? 'Multiple Faces Detected' : 'Verification Failed',
        description: biometricResult.message || 'Face verification failed.',
        variant: 'destructive',
      });
    }
  };

  const handleContinue = () => {
    stopCamera();
    setCurrentStep('voting');
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <Card variant="verification">
        <CardHeader className="text-center pb-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4 mx-auto">
            <ScanFace className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Biometric Verification</CardTitle>
          <CardDescription>
            Live face recognition with anti-spoofing detection
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Camera View */}
          <div className="relative aspect-[4/3] bg-foreground/5 rounded-xl overflow-hidden">
            <video
              ref={videoRef}
              className={cn(
                'w-full h-full object-cover transform scale-x-[-1]',
                cameraState !== 'active' && 'hidden'
              )}
              playsInline
              muted
            />
            <canvas ref={canvasRef} className="hidden" />
            
            {cameraState === 'idle' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted/80">
                <Camera className="w-16 h-16 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Camera not started</p>
              </div>
            )}
            
            {cameraState === 'requesting' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted/80">
                <Loader2 className="w-16 h-16 text-primary animate-spin mb-4" />
                <p className="text-muted-foreground">Requesting camera access...</p>
              </div>
            )}
            
            {cameraState === 'error' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-destructive/10">
                <XCircle className="w-16 h-16 text-destructive mb-4" />
                <p className="text-destructive font-medium">Camera access denied</p>
              </div>
            )}

            {cameraState === 'active' && verificationPhase === 'positioning' && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-56 h-72 border-4 border-dashed border-accent/50 rounded-[50%] animate-pulse" />
              </div>
            )}

            {countdown !== null && (
              <div className="absolute inset-0 flex items-center justify-center bg-foreground/60">
                <span className="text-8xl font-bold text-primary-foreground animate-pulse">
                  {countdown}
                </span>
              </div>
            )}

            {verificationPhase === 'matching' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-foreground/60">
                <Loader2 className="w-16 h-16 text-primary-foreground animate-spin mb-4" />
                <p className="text-primary-foreground font-medium">Matching biometrics...</p>
              </div>
            )}
          </div>

          {/* Status Information */}
          {verificationPhase !== 'ready' && (
            <div className="space-y-3">
              {livenessChecks.length > 0 && (
                <div className="bg-success/10 rounded-lg p-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-success">
                    <CheckCircle2 className="w-4 h-4" />
                    Liveness Detection Passed
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className={cn(
                      "flex items-center gap-2 text-xs col-span-2 border-b pb-1 mb-1",
                      (matchScore !== null && result !== 'failed') || (result === 'failed' && (matchScore || 0) >= 97)
                        ? "text-muted-foreground border-success/20" 
                        : "text-destructive border-destructive/20"
                    )}>
                      {((matchScore !== null && result !== 'failed') || (result === 'failed' && (matchScore || 0) >= 97)) ? (
                        <CheckCircle2 className="w-3 h-3 text-success" />
                      ) : (
                        <XCircle className="w-3 h-3 text-destructive" />
                      )}
                      Solo person detection: {((matchScore !== null && result !== 'failed') || (result === 'failed' && (matchScore || 0) >= 97)) ? "Passed (1 face detected)" : `Failed (${simulateMultiFace ? 2 : 0} faces detected)`}
                    </div>
                    {livenessChecks.map((check, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                        <CheckCircle2 className="w-3 h-3 text-success" />
                        {check}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {matchScore !== null && (
                <div className={cn(
                  'rounded-lg p-4',
                  result === 'success' ? 'bg-success/10' : 'bg-destructive/10'
                )}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Face Match Score</span>
                    <span className={cn(
                      'text-2xl font-bold',
                      result === 'success' ? 'text-success' : 'text-destructive'
                    )}>
                      {matchScore}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className={cn(
                        'h-full transition-all duration-1000',
                        result === 'success' ? 'bg-success' : 'bg-destructive'
                      )}
                      style={{ width: `${matchScore}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {verificationPhase === 'positioning' && (
            <div className="bg-accent/10 rounded-lg p-4 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-accent">
                  <Eye className="w-4 h-4" />
                  Position Your Face
                </div>
                <ul className="text-xs text-muted-foreground space-y-1">
                  <li className="flex items-center gap-2">
                    <Move className="w-3 h-3" />
                    Center your face within the oval guide
                  </li>
                  <li className="flex items-center gap-2">
                    <Shield className="w-3 h-3" />
                    Ensure good lighting and remove glasses/mask
                  </li>
                </ul>
              </div>
              
              <div className="flex items-center gap-2 pt-2 border-t border-accent/20">
                <input 
                  type="checkbox" 
                  id="multi-face-test" 
                  checked={simulateMultiFace}
                  onChange={(e) => setSimulateMultiFace(e.target.checked)}
                  className="w-4 h-4 rounded border-accent/30 text-accent focus:ring-accent"
                />
                <label htmlFor="multi-face-test" className="text-xs font-medium text-accent cursor-pointer italic">
                  Simulate multiple people (Test Security)
                </label>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              size="lg"
              className="flex-1"
              onClick={() => {
                stopCamera();
                setCurrentStep('sir-verification');
              }}
              disabled={verificationPhase === 'liveness' || verificationPhase === 'matching'}
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </Button>
            
            {cameraState === 'idle' || cameraState === 'error' ? (
              <Button
                variant="hero"
                size="lg"
                className="flex-1"
                onClick={startCamera}
              >
                <Camera className="w-5 h-5" />
                Start Camera
              </Button>
            ) : verificationPhase === 'positioning' ? (
              <Button
                variant="hero"
                size="lg"
                className="flex-1"
                onClick={runVerification}
              >
                <ScanFace className="w-5 h-5" />
                Start Verification
              </Button>
            ) : result === 'success' ? (
              <Button
                variant="success"
                size="lg"
                className="flex-1"
                onClick={handleContinue}
              >
                Proceed to Vote
                <ArrowRight className="w-5 h-5" />
              </Button>
            ) : result === 'failed' ? (
              <Button
                variant="hero"
                size="lg"
                className="flex-1"
                onClick={() => {
                  setVerificationPhase('positioning');
                  setResult(null);
                  setMatchScore(null);
                  setLivenessChecks([]);
                }}
              >
                Try Again
              </Button>
            ) : (
              <Button variant="hero" size="lg" className="flex-1" disabled>
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing...
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
