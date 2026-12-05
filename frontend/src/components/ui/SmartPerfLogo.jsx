import React from 'react';

/**
 * Constructivist geometric Smart-Perf wordmark & compact mark
 * inspired by bold modular block typography.
 */
export default function SmartPerfLogo({
  variant = 'full',
  className = 'h-7 w-auto',
}) {
  if (variant === 'mark') {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Smart-Perf"
        className={`text-[#111215] dark:text-white ${className}`}
      >
        {/* Signature left dot */}
        <circle cx="10" cy="46" r="6" fill="currentColor" />
        {/* Interlocking geometric 's' + 'p' monogram */}
        <path
          fill="currentColor"
          d="M19 14H41V22H27V27H41V46H19V38H33V33H19V14Z"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          fill="currentColor"
          d="M44 18H62V44H51V56H44V18ZM51 25V36H55V25H51Z"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 396 76"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Smart-Perf"
      className={`text-[#111215] dark:text-white ${className}`}
    >
      {/* Signature left dot */}
      <circle cx="11" cy="50" r="9.5" fill="currentColor" />

      {/* s */}
      <path
        fill="currentColor"
        d="M25 24H57V33H36V38H57V60H25V51H46V46H25V24Z"
      />

      {/* m */}
      <path
        fill="currentColor"
        d="M61 24H111V60H99V34H92V60H80V34H73V60H61V24Z"
      />

      {/* a */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M117 24H152V60H115V38H140V33H117V24ZM126 45V52H140V45H126Z"
      />

      {/* r */}
      <path fill="currentColor" d="M156 24H187V35H168V60H156V24Z" />

      {/* t (tall ascender + bold crossbar) */}
      <path
        fill="currentColor"
        d="M203 8H216V20H229V31H216V60H203V31H191V20H203V8Z"
      />

      {/* modular block separator */}
      <rect x="232" y="38" width="9" height="9" fill="currentColor" />

      {/* p (descender) */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M244 24H282V56H256V72H244V24ZM256 34V46H270V34H256Z"
      />

      {/* e */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M286 24H322V46H298V52H322V60H286V24ZM298 32V38H310V32H298Z"
      />

      {/* r (stepped up constructivist beat) */}
      <path fill="currentColor" d="M326 14H357V25H338V60H326V14Z" />

      {/* f (tall ascender interlocking beside stepped r) */}
      <path
        fill="currentColor"
        d="M360 8H392V19H372V26H384V36H372V60H360V36H352V26H360V8Z"
      />
    </svg>
  );
}
