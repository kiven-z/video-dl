import type { ReactNode } from 'react';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';

import { Dialog } from './dialog';

/** Open options for imperative confirm / warning, matching antd `modal.confirm` */
interface DialogConfirmConfig {
  title: string;
  content?: ReactNode;
  onOk?: () => void | Promise<void>;
  onCancel?: () => void;
  afterClose?: () => void;
  okText?: string;
  cancelText?: string;
}

/** Instance returned by `confirm` / `warning` */
interface DialogConfirmInstance {
  destroy: () => void;
  update: (patch: Partial<DialogConfirmConfig>) => void;
}

interface DialogApi {
  confirm: (config: DialogConfirmConfig) => DialogConfirmInstance;
  warning: (config: DialogConfirmConfig) => DialogConfirmInstance;
}

interface ConfirmItem {
  id: string;
  open: boolean;
  config: DialogConfirmConfig;
  confirmLoading: boolean;
  showCancel: boolean;
}

const DialogApiContext = createContext<DialogApi | null>(null);

/**
 * Imperative confirm dialog. Must be used inside `DialogProvider`, matching antd `App.useApp().modal`.
 */
export function useDialog(): DialogApi {
  const api = useContext(DialogApiContext);

  if (!api) {
    throw new Error('useDialog must be used within a DialogProvider.');
  }

  return api;
}

/**
 * Mount the confirm host at the root so `useDialog().confirm` / `warning` can see i18n and the theme.
 * Only one layer at a time: opening again replaces the current item.
 */
export function DialogProvider({ children }: { children: ReactNode }) {
  const [item, setItem] = useState<ConfirmItem | null>(null);

  const openConfirm = useCallback((config: DialogConfirmConfig, showCancel: boolean): DialogConfirmInstance => {
    const id = crypto.randomUUID();

    setItem({
      id,
      open: true,
      config,
      confirmLoading: false,
      showCancel,
    });

    return {
      destroy() {
        setItem((prev) => (prev?.id === id && prev.open ? { ...prev, open: false, confirmLoading: false } : prev));
      },
      update(patch) {
        setItem((prev) => (prev?.id === id ? { ...prev, config: { ...prev.config, ...patch } } : prev));
      },
    };
  }, []);

  const api = useMemo(
    () => ({
      confirm: (config: DialogConfirmConfig) => openConfirm(config, true),
      warning: (config: DialogConfirmConfig) => openConfirm(config, false),
    }),
    [openConfirm]
  );

  /**
   * Close the current confirm dialog on cancel.
   *
   * Return immediately when the current item is not open.
   * Call `onCancel` from the config.
   * Set `open` to false and clear `confirmLoading`, starting the close animation.
   * Keep the current item until the close animation finishes, then unmount it.
   */
  function requestClose() {
    if (!item?.open) {
      return;
    }

    item.config.onCancel?.();
    setItem((prev) => (prev?.id === item.id && prev.open ? { ...prev, open: false, confirmLoading: false } : prev));
  }

  /**
   * Handle the confirm button.
   *
   * Return immediately when the current item is not open or a confirm is already in progress.
   * Set `open` to false immediately when `onOk` is not provided.
   * Set `confirmLoading` to true first when `onOk` is provided.
   * On success, close and clear loading; on failure, clear loading and stay open.
   */
  function handleConfirm() {
    if (!item?.open || item.confirmLoading) {
      return;
    }

    const { id, config } = item;
    const { onOk } = config;

    if (!onOk) {
      setItem((prev) => (prev?.id === id && prev.open ? { ...prev, open: false } : prev));

      return;
    }

    setItem((prev) => (prev?.id === id ? { ...prev, confirmLoading: true } : prev));

    void Promise.resolve(onOk()).then(
      () => {
        setItem((prev) => (prev?.id === id && prev.open ? { ...prev, open: false, confirmLoading: false } : prev));
      },
      () => {
        setItem((prev) => (prev?.id === id ? { ...prev, confirmLoading: false } : prev));
      }
    );
  }

  /**
   * Clean up after the close animation finishes.
   *
   * Return immediately when there is no current item.
   * Call `afterClose` from the config.
   * Unmount the current item from the host.
   */
  function handleAfterClose() {
    const closed = item;

    if (!closed) {
      return;
    }

    closed.config.afterClose?.();
    setItem((prev) => (prev?.id === closed.id ? null : prev));
  }

  return (
    <DialogApiContext.Provider value={api}>
      {children}
      {item ? (
        <Dialog
          key={item.id}
          cancelText={item.config.cancelText}
          confirmLoading={item.confirmLoading}
          isDismissable={false}
          okText={item.config.okText}
          open={item.open}
          showCancel={item.showCancel}
          showClose={false}
          title={item.config.title}
          onAfterClose={handleAfterClose}
          onCancel={requestClose}
          onConfirm={handleConfirm}
          onOpenChange={(open) => {
            if (!open) {
              requestClose();
            }
          }}
        >
          {item.config.content}
        </Dialog>
      ) : null}
    </DialogApiContext.Provider>
  );
}
