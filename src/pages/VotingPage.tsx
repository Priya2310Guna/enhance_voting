import { useVoting } from '@/context/VotingContext';
import { Header } from '@/components/layout/Header';
import { StepIndicator } from '@/components/voting/StepIndicator';
import { WelcomeStep } from '@/components/voting/WelcomeStep';
import { AadhaarStep } from '@/components/voting/AadhaarStep';
import { VoterIdStep } from '@/components/voting/VoterIdStep';
import { SIRVerificationStep } from '@/components/voting/SIRVerificationStep';
import { FaceRecognitionStep } from '@/components/voting/FaceRecognitionStep';
import { VotingStep } from '@/components/voting/VotingStep';
import { ConfirmationStep } from '@/components/voting/ConfirmationStep';
import { SecurityAuditLog } from '@/components/voting/SecurityAuditLog';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function VotingContent() {
  const { currentStep, isAuthenticated } = useVoting();
  const navigate = useNavigate();

  // Redirect to auth if trying to access protected steps
  useEffect(() => {
    if (!isAuthenticated && currentStep !== 'welcome') {
      navigate('/auth');
    }
  }, [isAuthenticated, currentStep, navigate]);

  const renderStep = () => {
    switch (currentStep) {
      case 'welcome':
        return <WelcomeStep />;
      case 'aadhaar':
        return <AadhaarStep />;
      case 'voter-id':
        return <VoterIdStep />;
      case 'sir-verification':
        return <SIRVerificationStep />;
      case 'face-recognition':
        return <FaceRecognitionStep />;
      case 'voting':
        return <VotingStep />;
      case 'confirmation':
        return <ConfirmationStep />;
      default:
        return <WelcomeStep />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex flex-col">
      <Header />
      <StepIndicator currentStep={currentStep} />
      <main className="flex-1 py-8 px-6">
        {renderStep()}
      </main>
      <SecurityAuditLog />
    </div>
  );
}

export default function VotingPage() {
  return <VotingContent />;
}
