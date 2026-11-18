import './SmartImage.css';

interface LoadingSpinnerProps {
  label?: string;
  fullPage?: boolean;
}

export default function LoadingSpinner({ label = 'Đang tải…', fullPage = false }: LoadingSpinnerProps) {
  return (
    <div className={`loading-spinner ${fullPage ? 'is-fullpage' : ''}`} role="status" aria-live="polite">
      <span className="loading-spinner-ring" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
