import { cn } from '@/lib/utils';
import { Check, Shield, User, CreditCard, ScanFace, Vote, FileCheck } from 'lucide-react';
import { VerificationStep } from '@/types/voting';

interface StepIndicatorProps {
  currentStep: VerificationStep;
}

const steps = [
  { id: 'welcome', label: 'Start', icon: Shield },
  { id: 'aadhaar', label: 'Aadhaar', icon: CreditCard },
  { id: 'voter-id', label: 'Voter ID', icon: User },
  { id: 'sir-verification', label: 'SIR Check', icon: FileCheck },
  { id: 'face-recognition', label: 'Biometric', icon: ScanFace },
  { id: 'voting', label: 'Vote', icon: Vote },
  { id: 'confirmation', label: 'Done', icon: Check },
];

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  const currentIndex = steps.findIndex(s => s.id === currentStep);

  return (
    <div className="w-full py-4 px-6 bg-card/80 backdrop-blur-sm border-b border-border">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isComplete = index < currentIndex;
            const isCurrent = index === currentIndex;
            const isPending = index > currentIndex;

            return (
              <div key={step.id} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div
                    className={cn(
                      'w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300',
                      isComplete && 'bg-success text-success-foreground shadow-soft',
                      isCurrent && 'bg-gradient-primary text-primary-foreground shadow-medium animate-pulse-ring',
                      isPending && 'bg-muted text-muted-foreground'
                    )}
                  >
                    {isComplete ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <Icon className="w-5 h-5" />
                    )}
                  </div>
                  <span
                    className={cn(
                      'text-xs mt-2 font-medium transition-colors',
                      isComplete && 'text-success',
                      isCurrent && 'text-primary',
                      isPending && 'text-muted-foreground'
                    )}
                  >
                    {step.label}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={cn(
                      'flex-1 h-0.5 mx-2 transition-colors duration-500',
                      index < currentIndex ? 'bg-success' : 'bg-border'
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
