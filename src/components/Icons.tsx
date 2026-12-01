import React from 'react';

export function HamsterTitleEmblem({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 128"
      className={className}
      role="img"
      aria-label="Хомяк Магнат"
    >
      <defs>
        <linearGradient id="goldPlaque" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id="bronzeFrame" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#5C4433" />
          <stop offset="100%" stopColor="#261C15" />
        </linearGradient>
      </defs>

      {/* Coin crest mark on left */}
      <g transform="translate(8, 18)">
        <circle cx="44" cy="44" r="40" fill="url(#bronzeFrame)" stroke="url(#goldPlaque)" strokeWidth="4" />
        <circle cx="44" cy="44" r="32" fill="none" stroke="#F59E0B" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="4 3" />
        {/* Stylized hamster silhouette ears + crown */}
        <path
          d="M28 24 L34 15 L44 21 L54 15 L60 24 Z"
          fill="url(#goldPlaque)"
        />
        <circle cx="31" cy="34" r="7" fill="#F59E0B" />
        <circle cx="57" cy="34" r="7" fill="#F59E0B" />
        <ellipse cx="44" cy="48" rx="18" ry="16" fill="#FDE68A" />
        <circle cx="37" cy="45" r="2.6" fill="#1F1612" />
        <circle cx="51" cy="45" r="2.6" fill="#1F1612" />
        <path d="M41 51 Q44 54 47 51" stroke="#1F1612" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </g>

      {/* Bespoke Russian display lockup */}
      <text
        x="110"
        y="58"
        fill="#FDE68A"
        fontFamily="Rubik, sans-serif"
        fontWeight="900"
        fontSize="44"
        letterSpacing="-0.5"
        style={{ paintOrder: 'stroke fill' }}
        stroke="#261C15"
        strokeWidth="6"
      >
        ХОМЯК
      </text>
      <text
        x="112"
        y="102"
        fill="url(#goldPlaque)"
        fontFamily="Rubik, sans-serif"
        fontWeight="800"
        fontSize="36"
        letterSpacing="2"
        style={{ paintOrder: 'stroke fill' }}
        stroke="#261C15"
        strokeWidth="5"
      >
        МАГНАТ
      </text>
    </svg>
  );
}

export function CoinEmblem({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="#78350F" stroke="#FBBF24" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="7.5" fill="#F59E0B" />
      <path d="M9.5 8.5 H13.5 C15 8.5 15.8 9.4 15.8 10.6 C15.8 11.8 15 12.7 13.5 12.7 H9.5 M9.5 7 V17 M8 14.5 H13.2" stroke="#451A03" strokeWidth="1.9" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function EnergyBoltIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M13.5 2.5 L5.5 13.2 H11.5 L10.2 21.5 L18.5 10.8 H12.5 Z"
        fill="#FBBF24"
        stroke="#451A03"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ProfitIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="#064E3B" stroke="#10B981" strokeWidth="1.6" />
      <path d="M6.5 15.5 L10.2 11.8 L13.2 14 L17.5 8.5" stroke="#6EE7B7" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M14.5 8.5 H17.5 V11.5" stroke="#6EE7B7" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

export function UpgradeIcon({ iconKey, className = 'w-6 h-6' }: { iconKey: string; className?: string }) {
  switch (iconKey) {
    case 'chart':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="4" fill="#2A2018" stroke="#F59E0B" strokeWidth="1.5" />
          <path d="M7 16 V12 M12 16 V8 M17 16 V10" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'layers':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M12 3 L21 8 L12 13 L3 8 Z" fill="#FBBF24" stroke="#451A03" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M3 12.5 L12 17.5 L21 12.5" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M3 16.5 L12 21.5 L21 16.5" stroke="#B45309" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      );
    case 'crown':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M3.5 18 L5.5 7.5 L10 12 L12 5.5 L14 12 L18.5 7.5 L20.5 18 Z" fill="#FBBF24" stroke="#451A03" strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="4" y="18" width="16" height="2.5" rx="1" fill="#D97706" />
        </svg>
      );
    case 'briefcase':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="3" y="7" width="18" height="13" rx="3" fill="#2A2018" stroke="#34D399" strokeWidth="1.6" />
          <path d="M8.5 7 V5.2 C8.5 4.5 9.1 4 9.8 4 H14.2 C14.9 4 15.5 4.5 15.5 5.2 V7" stroke="#6EE7B7" strokeWidth="1.8" fill="none" />
          <path d="M3 12.5 H21" stroke="#34D399" strokeWidth="1.5" />
        </svg>
      );
    case 'megaphone':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M4 10.5 H8.5 L17.5 6 V18 L8.5 13.5 H4 Z" fill="#10B981" stroke="#064E3B" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M7.5 13.5 L9 19 H6.5 L5.5 13.5" fill="#34D399" />
          <path d="M20 9.5 C21 10.8 21 13.2 20 14.5" stroke="#6EE7B7" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'globe':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="#064E3B" stroke="#34D399" strokeWidth="1.6" />
          <ellipse cx="12" cy="12" rx="4.2" ry="9" fill="none" stroke="#6EE7B7" strokeWidth="1.4" />
          <path d="M3.5 12 H20.5" stroke="#6EE7B7" strokeWidth="1.4" />
        </svg>
      );
    case 'server':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="4" y="4" width="16" height="6.5" rx="2" fill="#2A2018" stroke="#F59E0B" strokeWidth="1.5" />
          <rect x="4" y="13.5" width="16" height="6.5" rx="2" fill="#2A2018" stroke="#F59E0B" strokeWidth="1.5" />
          <circle cx="8" cy="7.2" r="1.2" fill="#34D399" />
          <circle cx="8" cy="16.7" r="1.2" fill="#FBBF24" />
        </svg>
      );
    case 'cpu':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="6" y="6" width="12" height="12" rx="2.5" fill="#2A2018" stroke="#FBBF24" strokeWidth="1.6" />
          <rect x="9.5" y="9.5" width="5" height="5" rx="1" fill="#F59E0B" />
          <path d="M9 3 V6 M15 3 V6 M9 18 V21 M15 18 V21 M3 9 H6 M3 15 H6 M18 9 H21 M18 15 H21" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="2.6" fill="#FBBF24" />
          <ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(30 12 12)" fill="none" stroke="#F59E0B" strokeWidth="1.5" />
          <ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(-30 12 12)" fill="none" stroke="#34D399" strokeWidth="1.5" />
        </svg>
      );
  }
}
