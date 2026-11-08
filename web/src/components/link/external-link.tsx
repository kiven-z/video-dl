import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface ExternalLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
}

function ExternalLink({ children, className, href }: ExternalLinkProps) {
  return (
    <a
      className={cn('underline-offset-4 hover:underline', className)}
      href={href}
      rel="noreferrer noopener"
      target="_blank"
      title={href}
    >
      {children}
    </a>
  );
}

export default ExternalLink;
