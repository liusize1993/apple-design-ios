/**
 * Imperative overlay functions — the default way to present popups.
 *
 * Call from wherever the click happens: no component to pre-mount, no
 * root provider, no context. Styles come from the CSS :root variables
 * imported once with the library stylesheet, so they cannot be lost
 * by calling outside the component tree. The declarative components
 * remain available and share the same rendering core.
 */
import type { ReactNode } from "react";
import { mountOverlay, type OverlayHandle } from "./mount";
import { Toast, type ToastProps } from "../components/Toast";

import {
  Alert,
  type AlertAction,
  type AlertProps,
} from "../components/Alert";

import {
  ActionSheet,
  type ActionSheetAction,
  type ActionSheetProps,
} from "../components/ActionSheet";

import {
  Sheet,
  type SheetProps,
} from "../components/Sheet";

import {
  Notification,
  type NotificationProps,
} from "../components/Notification";

import {
  ActivityView,
  type ActivityViewProps,
} from "../components/ActivityView";

import {
  Menu,
  type MenuAnchorRect,
  type MenuItem,
  type MenuProps,
} from "../components/Menu";

import {
  Popover,
  type PopoverAnchorRect,
  type PopoverProps,
} from "../components/Popover";

/**
 * A Promise augmented with an imperative `close` method.
 */
export type CloseablePromise<T> = Promise<T> & {
  close: (result?: T) => void;
};

/** 浮层关闭原因：选中 / 点遮罩 / Escape / 程序关闭。 */
export type OverlayCloseReason = "selected" | "mask" | "escape" | "close";

/** 选择型浮层（Alert/ActionSheet/Menu）的统一结果形状。 */
export interface OverlayResult<A> {
  /** 选中的动作/条目，未选为 null。 */
  action: A | null;
  /** 关闭原因。 */
  reason: OverlayCloseReason;
}

export type ShowAlertOptions = Omit<AlertProps, "open" | "onClose" | "container"> & {
  anchor?: Element | null;
};

export type ShowActionSheetOptions = Omit<ActionSheetProps, "open" | "onClose" | "container"> & {
  anchor?: Element | null;
};

export type ShowSheetOptions = Omit<SheetProps, "open" | "onClose" | "container"> & {
  anchor?: Element | null;
};

export type ShowActivityViewOptions = Omit<ActivityViewProps, "open" | "onClose" | "container"> & {
  anchor?: Element | null;
};

export type NotifyOptions = Omit<NotificationProps, "open" | "onClose" | "container"> & {
  anchor?: Element | null;
};

export type ShowMenuOptions = {
  anchor: Element | MenuAnchorRect;
  items: MenuItem[];
  width?: MenuProps["width"];
  className?: string;
};

export type ShowPopoverOptions = {
  anchor: Element | PopoverAnchorRect;
  content?: ReactNode;
  children?: ReactNode;
  width?: PopoverProps["width"];
  maskClosable?: PopoverProps["maskClosable"];
  className?: string;
};

function isElement(value: unknown): value is Element {
  return typeof Element !== "undefined" && value instanceof Element;
}

/**
 * Show an alert and resolve with the selected action or null on dismiss.
 */
export function showAlert(options: ShowAlertOptions): CloseablePromise<OverlayResult<AlertAction>> {
  const { anchor, ...rest } = options;
  let selectedAction: AlertAction | null = null;

  const handle = mountOverlay<OverlayResult<AlertAction>>(
    (close, container) => (
      <Alert
        open
        {...rest}
        actions={rest.actions.map((action) => ({
          ...action,
          onClick: () => {
            selectedAction = action;
            action.onClick?.();
          },
        }))}
        container={container}
        onClose={(action?: AlertAction | null) => {
          const chosen = selectedAction ?? action ?? null;
          close({ action: chosen, reason: chosen ? "selected" : "mask" });
        }}
      />
    ),
    {
      anchor: anchor ?? null,
      escapeClosable: true,
      escapeResult: { action: null, reason: "escape" },
    },
  );

  const closeable = handle.closed as CloseablePromise<OverlayResult<AlertAction>>;
  closeable.close = (
    result: OverlayResult<AlertAction> = { action: null, reason: "close" },
  ) => {
    handle.close(result);
  };

  return closeable;
}

/**
 * Show an action sheet and resolve with the selected action or null on dismiss.
 */
export function showActionSheet(
  options: ShowActionSheetOptions,
): CloseablePromise<OverlayResult<ActionSheetAction>> {
  const { anchor, ...rest } = options;
  let selectedAction: ActionSheetAction | null = null;

  const handle = mountOverlay<OverlayResult<ActionSheetAction>>(
    (close, container) => (
      <ActionSheet
        open
        {...rest}
        actions={rest.actions.map((action) => ({
          ...action,
          onClick: () => {
            selectedAction = action;
            action.onClick?.();
          },
        }))}
        container={container}
        onClose={(action?: ActionSheetAction | null) => {
          const chosen = selectedAction ?? action ?? null;
          close({ action: chosen, reason: chosen ? "selected" : "mask" });
        }}
      />
    ),
    {
      anchor: anchor ?? null,
      escapeClosable: true,
      escapeResult: { action: null, reason: "escape" },
    },
  );

  const closeable = handle.closed as CloseablePromise<OverlayResult<ActionSheetAction>>;
  closeable.close = (
    result: OverlayResult<ActionSheetAction> = { action: null, reason: "close" },
  ) => {
    handle.close(result);
  };

  return closeable;
}

/**
 * Show a declarative Sheet imperatively.
 */
export function showSheet(options: ShowSheetOptions): OverlayHandle<void> {
  const { anchor, ...rest } = options;

  return mountOverlay<void>(
    (close, container) => (
      <Sheet
        open
        {...rest}
        container={container}
        onClose={() => close()}
      />
    ),
    {
      anchor: anchor ?? null,
      escapeClosable: true,
    },
  );
}

/**
 * Show an ActivityView imperatively.
 */
export function showActivityView(options: ShowActivityViewOptions): OverlayHandle<void> {
  const { anchor, ...rest } = options;

  return mountOverlay<void>(
    (close, container) => (
      <ActivityView
        open
        {...rest}
        container={container}
        onClose={() => close()}
      />
    ),
    {
      anchor: anchor ?? null,
      escapeClosable: true,
    },
  );
}

/**
 * Show a Notification imperatively. Escape does not close notifications.
 */
export function notify(options: NotifyOptions): OverlayHandle<void> {
  const { anchor, ...rest } = options;

  return mountOverlay<void>(
    (close, container) => (
      <Notification
        open
        {...rest}
        container={container}
        onClose={() => close()}
      />
    ),
    {
      anchor: anchor ?? null,
      escapeClosable: false,
    },
  );
}

/**
 * Show a Menu imperatively. If `anchor` is an Element, its bounding rect is
 * captured immediately and used for appearance detection.
 */
export function showMenu(options: ShowMenuOptions): CloseablePromise<OverlayResult<MenuItem>> {
  const { anchor, items, width, className } = options;
  const anchorElement = isElement(anchor) ? anchor : null;
  const anchorRect: MenuAnchorRect = isElement(anchor)
    ? (() => {
        const rect = anchor.getBoundingClientRect();
        return {
          top: rect.top,
          left: rect.left,
          bottom: rect.bottom,
          right: rect.right,
          width: rect.width,
          height: rect.height,
        };
      })()
    : anchor;

  let selectedItem: MenuItem | null = null;

  const handle = mountOverlay<OverlayResult<MenuItem>>(
    (close, container) => (
      <Menu
        open
        items={items.map((item) => {
          if (item.label == null) {
            return item;
          }

          return {
            ...item,
            onClick: () => {
              selectedItem = item;
              item.onClick?.();
            },
          };
        })}
        anchorRect={anchorRect}
        width={width}
        className={className}
        container={container}
        onClose={(item?: MenuItem | null) => {
          const chosen = selectedItem ?? item ?? null;
          close({ action: chosen, reason: chosen ? "selected" : "mask" });
        }}
      />
    ),
    {
      anchor: anchorElement,
      escapeClosable: true,
      escapeResult: { action: null, reason: "escape" },
    },
  );

  const closeable = handle.closed as CloseablePromise<OverlayResult<MenuItem>>;
  closeable.close = (
    result: OverlayResult<MenuItem> = { action: null, reason: "close" },
  ) => {
    handle.close(result);
  };

  return closeable;
}

/**
 * Show a Popover imperatively. Accepts `content` or `children`; when both are
 * supplied, `children` wins.
 */
export function showPopover(options: ShowPopoverOptions): OverlayHandle<void> {
  const {
    anchor,
    content,
    children,
    width,
    maskClosable,
    className,
  } = options;

  const anchorElement = isElement(anchor) ? anchor : null;
  const anchorRect: PopoverAnchorRect = isElement(anchor)
    ? (() => {
        const rect = anchor.getBoundingClientRect();
        return {
          top: rect.top,
          left: rect.left,
          bottom: rect.bottom,
          right: rect.right,
          width: rect.width,
          height: rect.height,
        };
      })()
    : anchor;

  const popoverContent = children ?? content;

  return mountOverlay<void>(
    (close, container) => (
      <Popover
        open
        anchorRect={anchorRect}
        width={width}
        maskClosable={maskClosable}
        className={className}
        container={container}
        onClose={() => close()}
      >
        {popoverContent}
      </Popover>
    ),
    {
      anchor: anchorElement,
      escapeClosable: true,
    },
  );
}

/** toast() 选项。 */
export type ToastOptions = Omit<ToastProps, "open" | "children" | "onClose" | "container"> & {
  anchor?: Element | null;
};

// Toast 队列：同一时间只显示一条，后来排队（FIFO）。
let toastQueue: Promise<void> = Promise.resolve();

/**
 * 函数式轻提示：toast("已保存") 一行调用，自动消失，进浮层栈。
 * 返回句柄可提前 close()，closed 在消失后 resolve。
 */
export function toast(
  message: ReactNode,
  options: ToastOptions = {},
): OverlayHandle<void> {
  const { anchor, ...rest } = options;
  let handle: OverlayHandle<void> | null = null;
  let resolveClosed!: () => void;
  const closed = new Promise<void>((resolve) => { resolveClosed = resolve; });
  toastQueue = toastQueue.then(async () => {
    handle = mountOverlay<void>(
      (close, container) => (
        <Toast open {...rest} container={container} onClose={() => close()}>
          {message}
        </Toast>
      ),
      { anchor: anchor ?? null, escapeClosable: false },
    );
    await handle.closed;
    resolveClosed();
  });
  return {
    close: () => handle?.close(),
    closed,
  };
}
