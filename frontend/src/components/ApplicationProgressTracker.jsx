import React from 'react';
import { Check, XCircle, Clock } from 'lucide-react';

const STAGES = [
  { num: 1, label: 'Application Submitted' },
  { num: 2, label: 'Document Verification' },
  { num: 3, label: 'Application Under Review' },
  { num: 4, label: 'Application Approved / Rejected' },
  { num: 5, label: 'Solar Installation Scheduled' },
  { num: 6, label: 'Solar Panel Installation Completed' }
];

export default function ApplicationProgressTracker({ currentStage = 1, status = 'Submitted' }) {
  const isRejected = status === 'Rejected';

  return (
    <div className="w-full py-2">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        {STAGES.map((stage) => {
          const isCompleted =
            !isRejected &&
            (stage.num < currentStage ||
              (stage.num === currentStage &&
                (status === 'Installation Completed' || status === 'Approved')));
          const isCurrent = stage.num === currentStage && !isCompleted;
          const isRejectedStep = isRejected && stage.num === 4;

          let cardStyle = 'bg-slate-50 border-slate-200 text-slate-500';
          let circleStyle = 'bg-slate-200 text-slate-600';

          if (isRejectedStep) {
            cardStyle = 'bg-red-50 border-red-300 text-red-900 shadow-sm';
            circleStyle = 'bg-red-600 text-white';
          } else if (isCompleted) {
            cardStyle = 'bg-agri-50 border-agri-300 text-agri-900';
            circleStyle = 'bg-agri-700 text-white';
          } else if (isCurrent) {
            cardStyle = 'bg-sunlight-50 border-sunlight-400 text-agri-900 ring-2 ring-sunlight-300 shadow-sm';
            circleStyle = 'bg-sunlight-400 text-agri-900 font-extrabold';
          }

          return (
            <div
              key={stage.num}
              className={`rounded-2xl border p-3.5 flex flex-col justify-between transition-all ${cardStyle}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${circleStyle}`}
                >
                  {isRejectedStep ? (
                    <XCircle className="w-4 h-4" />
                  ) : isCompleted ? (
                    <Check className="w-4 h-4" />
                  ) : isCurrent ? (
                    <Clock className="w-4 h-4" />
                  ) : (
                    stage.num
                  )}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-wide opacity-75">
                  Step {stage.num}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-bold leading-snug">
                {stage.num === 4 && status === 'Approved'
                  ? 'Application Approved'
                  : stage.num === 4 && isRejected
                  ? 'Application Rejected'
                  : stage.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
