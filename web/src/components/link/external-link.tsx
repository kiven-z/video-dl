import { cn } from '@/lib/utils';
import { PropsWithChildren } from '@/type/type';

interface ExternalLinkProps extends PropsWithChildren {
  href: string;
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
