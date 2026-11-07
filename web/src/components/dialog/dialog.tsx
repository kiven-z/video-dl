import type { ReactNode } from 'react';

import { Loader2Icon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { waitOverlayExitAnimations } from '@/components/overlay';
import { Button } from '@/components/ui/button';
import { Dialog as DialogRoot, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

/** Dialog size */
type DialogSize = 'xs' | 'sm' | 'md' | 'lg' | 'cover' | 'full';

/** Controlled Dialog open options, matching antd Modal's `open` model */
interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
  size?: DialogSize;
  className?: string;
  /** Hide the footer actions; default `false` */
  hideFooter?: boolean;
  /** Close when the mask is clicked; default `true` */
  isDismissable?: boolean;
  /** Disable closing on Escape; default `false` */
  isKeyboardDismissDisabled?: boolean;
  /** Show the close button in the top-right corner; default `true` */
  showClose?: boolean;
  /** Show the cancel button; default `true` */
  showCancel?: boolean;
  okText?: string;
  cancelText?: string;
  confirmLoading?: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
  /** Called after the close animation finishes */
  onAfterClose?: () => void;
}

const DIALOG_SIZE_CLASS: Record<DialogSize, string> = {
  xs: 'sm:max-w-xs',
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-md',
  lg: 'sm:max-w-lg',
  cover: 'sm:max-w-3xl',
  full: 'h-[calc(100%-2rem)] max-w-[calc(100%-2rem)] sm:max-w-[calc(100%-2rem)]',
};

/**
 * Controlled dialog: the caller owns `open`, and the body is passed as children in the same tree.
 */
export function Dialog({
  open,
  onOpenChange,
  title,
  children,
  size = 'sm',
  className,
  hideFooter = false,
  isDismissable = true,
  isKeyboardDismissDisabled = false,
  showClose = true,
  showCancel = true,
  okText,
  cancelText,
  confirmLoading = false,
  onConfirm,
  onCancel,
  onAfterClose,
}: DialogProps) {
  const { t } = useTranslation();
  const contentRef = useRef<HTMLDivElement>(null);
  const onAfterCloseRef = useRef(onAfterClose);
  const [mounted, setMounted] = useState(open);

  onAfterCloseRef.current = onAfterClose;

  if (open && !mounted) {
    setMounted(true);
  }

  useEffect(() => {
    if (open || !mounted) {
      return;
    }

    return waitOverlayExitAnimations(contentRef.current, () => {
      setMounted(false);
      onAfterCloseRef.current?.();
    });
  }, [open, mounted]);

  function handleCancel() {
    if (onCancel) {
      onCancel();

      return;
    }

    onOpenChange(false);
  }

  function handleConfirm() {
    if (onConfirm) {
      onConfirm();

      return;
    }

    onOpenChange(false);
  }

  if (!mounted) {
    return null;
  }

  return (
    <DialogRoot open={open} onOpenChange={onOpenChange}>
      <DialogContent
        ref={contentRef}
        className={cn(DIALOG_SIZE_CLASS[size], className)}
        showCloseButton={showClose}
        onEscapeKeyDown={(event) => {
          if (isKeyboardDismissDisabled) {
            event.preventDefault();
          }
        }}
        onInteractOutside={(event) => {
          if (!isDismissable) {
            event.preventDefault();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="text-sm">{children}</div>
        {hideFooter ? null : (
          <DialogFooter>
            {showCancel ? (
              <Button variant="secondary" onClick={handleCancel}>
                {cancelText ?? t('dialog.close')}
              </Button>
            ) : null}
            <Button disabled={confirmLoading} onClick={handleConfirm}>
              {confirmLoading ? <Loader2Icon className="animate-spin" /> : null}
              {okText ?? t('dialog.confirm')}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </DialogRoot>
  );
}
