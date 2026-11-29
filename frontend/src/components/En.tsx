import type { ReactNode } from 'react';

const HEBREW = /[֐-׿]/;

/** English content inside the Hebrew interface: always left to right. */
export function En({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span dir="ltr" lang="en" className={className ? `en ${className}` : 'en'}>
      {children}
    </span>
  );
}

/** Shows a text in its own direction: Hebrew right to left, anything else left to right. */
export function AutoText({ text, className }: { text: string; className?: string }) {
  if (HEBREW.test(text)) {
    return (
      <span dir="rtl" className={className}>
        {text}
      </span>
    );
  }
  return <En className={className}>{text}</En>;
}
