import type { ReactNode } from 'react';

import { Loader2Icon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { waitOverlayExitAnimations } from '@/components/overlay';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';

/** Controlled Drawer open options, matching antd Drawer's `open` model */
interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
  /** Edge the drawer slides from; default `right` */
  placement?: 'right' | 'left' | 'top' | 'bottom';
  className?: string;
  /** Hide the footer actions; default `false` */
  hideFooter?: boolean;
  /** Close when the mask is clicked; default `true` */
  isDismissable?: boolean;
  /** Disable closing on Escape; default `false` */
  isKeyboardDismissDisabled?: boolean;
  /** Show the close button in the top-right corner; default `true` */
  showClose?: boolean;
  confirmLoading?: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
}

/**
 * Controlled drawer: the caller owns `open`, and the body is passed as children in the same tree.
 */
export function Drawer({
  open,
  onOpenChange,
  title,
  children,
  placement = 'right',
  className,
  hideFooter = false,
  isDismissable = true,
  isKeyboardDismissDisabled = false,
  showClose = true,
  confirmLoading = false,
  onConfirm,
  onCancel,
}: DrawerProps) {
  const { t } = useTranslation();
  const contentRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(open);

  if (open && !mounted) {
    setMounted(true);
  }

  useEffect(() => {
    if (open || !mounted) {
      return;
    }

    return waitOverlayExitAnimations(contentRef.current, () => {
      setMounted(false);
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
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        ref={contentRef}
        className={className}
        showCloseButton={showClose}
        side={placement}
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
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-auto px-4 text-sm">{children}</div>
        {hideFooter ? null : (
          <SheetFooter>
            <Button variant="secondary" onClick={handleCancel}>
              {t('dialog.close')}
            </Button>
            <Button disabled={confirmLoading} onClick={handleConfirm}>
              {confirmLoading ? <Loader2Icon className="animate-spin" /> : null}
              {t('dialog.confirm')}
            </Button>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
