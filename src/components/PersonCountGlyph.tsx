import React from 'react';
import { PlayerCountPreset } from '../types';

interface PersonCountGlyphProps {
  preset: Exclude<PlayerCountPreset, 'any'>;
  className?: string;
}

export const PersonCountGlyph: React.FC<PersonCountGlyphProps> = ({ preset, className }) => {
  if (preset === '1') {
    return (
      <svg viewBox="0 0 64 48" className={className || 'h-12 w-16'} aria-hidden="true">
        <circle cx="32" cy="14" r="7.5" fill="currentColor" />
        <path d="M17 41c0-8.3 6.7-14 15-14s15 5.7 15 14H17z" fill="currentColor" />
      </svg>
    );
  }

  if (preset === '2') {
    return (
      <svg viewBox="0 0 72 48" className={className || 'h-12 w-18'} aria-hidden="true">
        <g>
          <circle cx="24" cy="15" r="6.5" fill="currentColor" />
          <path d="M11 40c0-7.2 5.8-12.5 13-12.5s13 5.3 13 12.5H11z" fill="currentColor" />
        </g>
        <g>
          <circle cx="48" cy="15" r="6.5" fill="currentColor" stroke="currentColor" strokeWidth="0.5" />
          <path d="M35 40c0-7.2 5.8-12.5 13-12.5s13 5.3 13 12.5H35z" fill="currentColor" />
        </g>
      </svg>
    );
  }

  if (preset === '3-4') {
    return (
      <svg viewBox="0 0 80 48" className={className || 'h-12 w-20'} aria-hidden="true">
        <circle cx="40" cy="12" r="5.8" fill="currentColor" opacity="0.65" />
        <path d="M29 33c0-6.1 4.9-10.5 11-10.5s11 4.4 11 10.5H29z" fill="currentColor" opacity="0.65" />
        <circle cx="22" cy="17" r="6" fill="currentColor" />
        <path d="M10 41c0-6.6 5.4-11.5 12-11.5s12 4.9 12 11.5H10z" fill="currentColor" />
        <circle cx="58" cy="17" r="6" fill="currentColor" />
        <path d="M46 41c0-6.6 5.4-11.5 12-11.5s12 4.9 12 11.5H46z" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 92 48" className={className || 'h-12 w-22'} aria-hidden="true">
      <circle cx="33" cy="11.5" r="5.2" fill="currentColor" opacity="0.6" />
      <path d="M23 30c0-5.5 4.5-9.5 10-9.5s10 4 10 9.5H23z" fill="currentColor" opacity="0.6" />
      <circle cx="59" cy="11.5" r="5.2" fill="currentColor" opacity="0.6" />
      <path d="M49 30c0-5.5 4.5-9.5 10-9.5s10 4 10 9.5H49z" fill="currentColor" opacity="0.6" />
      <circle cx="19" cy="18" r="5.6" fill="currentColor" />
      <path d="M8 41c0-6.2 4.9-10.8 11-10.8s11 4.6 11 10.8H8z" fill="currentColor" />
      <circle cx="46" cy="18" r="5.6" fill="currentColor" />
      <path d="M35 41c0-6.2 4.9-10.8 11-10.8s11 4.6 11 10.8H35z" fill="currentColor" />
      <circle cx="73" cy="18" r="5.6" fill="currentColor" />
      <path d="M62 41c0-6.2 4.9-10.8 11-10.8s11 4.6 11 10.8H62z" fill="currentColor" />
    </svg>
  );
};
