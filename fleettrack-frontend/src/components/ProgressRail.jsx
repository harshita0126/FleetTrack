import { PROGRESS_STEPS, STATUS_META } from '../constants';

/** The job card's progress: Booked, In progress, Ready for pickup, Completed. */
export default function ProgressRail({ status }) {
  if (status === 'CANCELLED') {
    return <p className="rail-cancelled">This booking was cancelled.</p>;
  }

  const current = PROGRESS_STEPS.indexOf(status);

  return (
    <ol className="rail" aria-label="Service progress">
      {PROGRESS_STEPS.map((step, i) => {
        const state = status === 'COMPLETED' || i < current ? 'done' : i === current ? 'current' : 'todo';
        return (
          <li key={step} className={`rail-step ${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="rail-dot" aria-hidden="true" />
            <span className="rail-label">{STATUS_META[step].step}</span>
          </li>
        );
      })}
    </ol>
  );
}
