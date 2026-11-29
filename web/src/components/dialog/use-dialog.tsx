import type { ReactNode } from 'react';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';

import { Dialog } from './dialog';

import { PropsWithChildren } from '@/type/type';

/** 命令式确认 / 警告的打开参数，对应 antd 的 `modal.confirm` */
interface DialogConfirmConfig {
  title: string;
  content?: ReactNode;
  onOk?: () => void | Promise<void>;
  onCancel?: () => void;
  afterClose?: () => void;
  okText?: string;
  cancelText?: string;
}

/** `confirm` / `warning` 返回的实例 */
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
 * 命令式确认框。必须在 `DialogProvider` 内使用，对应 antd 的 `App.useApp().modal`。
 */
export function useDialog(): DialogApi {
  const api = useContext(DialogApiContext);

  if (!api) {
    throw new Error('useDialog must be used within a DialogProvider.');
  }

  return api;
}

/**
 * 在根上挂载确认框宿主，让 `useDialog().confirm` / `warning` 能读到文案和主题。
 * 同时只保留一层：再次打开会替换当前项。
 */
export function DialogProvider({ children }: PropsWithChildren) {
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
   * 取消时关闭当前确认框。
   *
   * 当前项未打开时直接返回。
   * 调用配置里的 `onCancel`。
   * 把 `open` 设为 false 并清掉 `confirmLoading`，开始关闭动画。
   * 关闭动画结束前保留当前项，结束后再卸载。
   */
  function requestClose() {
    if (!item?.open) {
      return;
    }

    item.config.onCancel?.();
    setItem((prev) => (prev?.id === item.id && prev.open ? { ...prev, open: false, confirmLoading: false } : prev));
  }

  /**
   * 处理确认按钮。
   *
   * 当前项未打开，或确认已在进行中时，直接返回。
   * 没有 `onOk` 时立刻把 `open` 设为 false。
   * 有 `onOk` 时先把 `confirmLoading` 设为 true。
   * 成功则关闭并清掉加载；失败则清掉加载并保持打开。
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
   * 关闭动画结束后清理。
   *
   * 没有当前项时直接返回。
   * 调用配置里的 `afterClose`。
   * 从宿主上卸载当前项。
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
