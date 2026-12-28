import { Check } from 'lucide-react';

export default function Stepper({ steps, currentStep, completedUpTo = 0, onStepClick }) {
  return (
    <nav className="bw-stepper" aria-label="Booking progress">
      <ol className="bw-stepper-list">
        {steps.map((label, index) => {
          const stepNo = index + 1;
          const isCurrent = stepNo === currentStep;
          const isDone = stepNo < currentStep || stepNo <= completedUpTo;
          const canJump = typeof onStepClick === 'function' && isDone && !isCurrent;

          return (
            <li
              key={label}
              className={`bw-step-item ${isCurrent ? 'active' : ''} ${isDone && !isCurrent ? 'done' : ''}`}
            >
              <button
                type="button"
                className="bw-step-btn"
                disabled={!canJump}
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => canJump && onStepClick(stepNo)}
              >
                <span className="bw-step-dot">
                  {isDone && !isCurrent ? <Check size={14} strokeWidth={2.5} /> : stepNo}
                </span>
                <span className="bw-step-label">{label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
