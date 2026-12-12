import { useId } from "react";

export default function SocialIcon({ id, className = "w-4 h-4" }) {
  const igGradId = useId();
  switch (id) {
    case "youtube":
    case "youtube-entrance":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
          <path
            fill={id === "youtube-entrance" ? "#e11d48" : "#ff0000"}
            d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1C24 15.9 24 12 24 12s0-3.9-.5-5.8Z"
          />
          <path fill="#ffffff" d="M9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
          <defs>
            <linearGradient id={igGradId} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#feda75" />
              <stop offset="30%" stopColor="#fa7e1e" />
              <stop offset="65%" stopColor="#d62976" />
              <stop offset="100%" stopColor="#4f5bd5" />
            </linearGradient>
          </defs>
          <rect width="24" height="24" rx="6" fill={`url(#${igGradId})`} />
          <circle
            cx="12"
            cy="12"
            r="4.2"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2"
          />
          <circle cx="17.5" cy="6.5" r="1.3" fill="#ffffff" />
        </svg>
      );
    case "telegram":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="12" fill="#26a5e4" />
          <path
            fill="#ffffff"
            d="m17.9 7.3-2 9.6c-.15.68-.55.85-1.12.53l-3.1-2.29-1.5 1.44c-.16.16-.3.3-.62.3l.22-3.16 5.75-5.2c.25-.22-.05-.35-.38-.13L8.04 12.9l-3.05-.95c-.66-.2-.68-.66.14-.98l11.9-4.59c.55-.2 1.03.13.87.92Z"
          />
        </svg>
      );
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="12" fill="#1877f2" />
          <path
            fill="#ffffff"
            d="M15.4 12.7h-2.2V21h-3.4v-8.3H8.1V9.8h1.7V7.9c0-2.3 1.2-3.7 3.8-3.7h2.4v2.9h-1.5c-.9 0-1.3.4-1.3 1.2v1.5h2.7l-.5 2.9Z"
          />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
          <rect width="24" height="24" rx="4" fill="#0a66c2" />
          <path
            fill="#ffffff"
            d="M6.9 9.5H4.2V19h2.7V9.5Zm-1.35-4.3a1.57 1.57 0 1 0 0 3.14 1.57 1.57 0 0 0 0-3.14ZM19.5 13.4c0-2.9-1.55-4.25-3.62-4.25-1.67 0-2.42.92-2.84 1.56V9.5h-2.7c.04.88 0 9.5 0 9.5h2.7v-5.3c0-.28.02-.56.1-.77.23-.56.74-1.15 1.61-1.15 1.14 0 1.6.87 1.6 2.14V19h2.7v-5.6h.45Z"
          />
        </svg>
      );
    default:
      return null;
  }
}
