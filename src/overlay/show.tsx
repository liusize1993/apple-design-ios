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
import { Alert, type AlertAction, type AlertProps } from "../components/Alert";
import {
  ActionSheet,
  type ActionSheetAction,
  type ActionSheetProps,
} from "../components/ActionSheet";
import { Sheet, type SheetProps } from "../components/Sheet";
import { Notification, type NotificationProps } from "../components/Notification";
import { ActivityView, type ActivityViewProps } from "../components/ActivityView";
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

/** 浮层关闭回调：will 在真正开始关闭时触发一次，did 在卸载与 DOM 移除后触发一次。 */
export interface OverlayDismissCallbacks<T> {
  /** 关闭真正开始时触发一次（canDismiss 通过后、卸载前）。 */
  onWillDismiss?: (result: T) => void;
  /** 卸载且 DOM 移除后触发一次（closed resolve 前）。 */
  onDidDismiss?: (result: T) => void;
}

/** 关闭守卫：返回 false 时阻止一切关闭路径。 */
export type CanDismiss = () => boolean | Promise<boolean>;

export type ShowAlertOptions = Omit<
  AlertProps,
  "open" | "onClose" | "container"
> & {
  anchor?: Element | null;
  canDismiss?: CanDismiss;
} & OverlayDismissCallbacks<OverlayResult<AlertAction>>;

export type ShowActionSheetOptions = Omit<
  ActionSheetProps,
  "open" | "onClose" | "container"
> & {
  anchor?: Element | null;
  canDismiss?: CanDismiss;
} & OverlayDismissCallbacks<OverlayResult<ActionSheetAction>>;

export type ShowSheetOptions = Omit<
  SheetProps,
  "open" | "onClose" | "container"
> & {
  anchor?: Element | null;
  canDismiss?: CanDismiss;
} & OverlayDismissCallbacks<OverlayResult<null>>;

export type ShowActivityViewOptions = Omit<
  ActivityViewProps,
  "open" | "onClose" | "container"
> & {
  anchor?: Element | null;
  canDismiss?: CanDismiss;
} & OverlayDismissCallbacks<OverlayResult<null>>;

export type NotifyOptions = Omit<
  NotificationProps,
  "open" | "onClose" | "container"
> & {
  anchor?: Element | null;
  canDismiss?: CanDismiss;
} & OverlayDismissCallbacks<OverlayResult<null>>;

export type ShowMenuOptions = {
  anchor: Element | MenuAnchorRect;
  items: MenuItem[];
  width?: MenuProps["width"];
  className?: string;
  canDismiss?: CanDismiss;
} & OverlayDismissCallbacks<OverlayResult<MenuItem>>;

export type ShowPopoverOptions = {
  anchor: Element | PopoverAnchorRect;
  content?: ReactNode;
  children?: ReactNode;
  width?: PopoverProps["width"];
  maskClosable?: PopoverProps["maskClosable"];
  className?: string;
  canDismiss?: CanDismiss;
} & OverlayDismissCallbacks<OverlayResult<null>>;

/** toast() 选项。 */
export type ToastOptions = Omit<
  ToastProps,
  "open" | "children" | "onClose" | "container"
> & {
  anchor?: Element | null;
  canDismiss?: CanDismiss;
} & OverlayDismissCallbacks<OverlayResult<null>>;

function isElement(value: unknown): value is Element {
  return typeof Element !== "undefined" && value instanceof Element;
}

/** 内部哨兵：标记 Escape 关闭路径（与普通关闭区分）。 */
const ESCAPE_SENTINEL = Symbol("ad-overlay-escape");

interface ReasonPayload {
  reason: OverlayCloseReason;
}

/** 通过运行时对象把关闭原因传给 mountOverlay（T 常为 void，仅内部使用）。 */
function closeWithReason<T>(
  close: (result?: T) => void,
  reason: OverlayCloseReason,
): void {
  (close as unknown as (result: ReasonPayload) => void)({ reason });
}

/** 从 mountOverlay 回调收到的 result 里解析关闭原因。 */
function readCloseReason(
  result: unknown,
  fallback: OverlayCloseReason,
): OverlayCloseReason {
  if (result === ESCAPE_SENTINEL) {
    return "escape";
  }
  if (result && typeof result === "object" && "reason" in result) {
    const candidate = (result as ReasonPayload).reason;
    if (
      candidate === "selected" ||
      candidate === "mask" ||
      candidate === "escape" ||
      candidate === "close"
    ) {
      return candidate;
    }
  }
  return fallback;
}

/** 无结果浮层的 will/did 适配：统一成 {action:null, reason}。 */
function voidCallbacks(
  onWillDismiss: OverlayDismissCallbacks<OverlayResult<null>>["onWillDismiss"],
  onDidDismiss: OverlayDismissCallbacks<OverlayResult<null>>["onDidDismiss"],
  fallback: OverlayCloseReason,
) {
  return {
    onWillDismiss: (result: void) => {
      onWillDismiss?.({ action: null, reason: readCloseReason(result, fallback) });
    },
    onDidDismiss: (result: void) => {
      onDidDismiss?.({ action: null, reason: readCloseReason(result, fallback) });
    },
  };
}

/** 把内部句柄收成 OverlayHandle<void>：closed 不外泄内部 reason 对象。 */
function voidHandle(handle: OverlayHandle<void>): OverlayHandle<void> {
  return {
    close: () => closeWithReason(handle.close, "close"),
    closed: handle.closed.then(() => undefined),
  };
}

/**
 * Show an alert and resolve with the selected action or null on dismiss.
 */
export function showAlert(
  options: ShowAlertOptions,
): CloseablePromise<OverlayResult<AlertAction>> {
  const { anchor, canDismiss, onWillDismiss, onDidDismiss, ...rest } = options;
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
          const chosen = selectedAction ?? (action && typeof action === "object" && "label" in action ? action : null);
          close({ action: chosen, reason: chosen ? "selected" : "mask" });
        }}
      />
    ),
    {
      anchor: anchor ?? null,
      escapeClosable: true,
      escapeResult: { action: null, reason: "escape" },
      canDismiss,
      onWillDismiss,
      onDidDismiss,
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
  const { anchor, canDismiss, onWillDismiss, onDidDismiss, ...rest } = options;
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
          const chosen = selectedAction ?? (action && typeof action === "object" && "label" in action ? action : null);
          close({ action: chosen, reason: chosen ? "selected" : "mask" });
        }}
      />
    ),
    {
      anchor: anchor ?? null,
      escapeClosable: true,
      escapeResult: { action: null, reason: "escape" },
      canDismiss,
      onWillDismiss,
      onDidDismiss,
    },
  );

  const closeable = handle.closed as CloseablePromise<
    OverlayResult<ActionSheetAction>
  >;
  closeable.close = (
    result: OverlayResult<ActionSheetAction> = { action: null, reason: "close" },
  ) => {
    handle.close(result);
  };

  return closeable;
}

/**
 * Show a declarative Sheet imperatively.
 * 备注: 遮罩/拖拽/关闭按钮都走组件 onClose，统一记 reason="mask"。
 */
export function showSheet(options: ShowSheetOptions): OverlayHandle<void> {
  const { anchor, canDismiss, onWillDismiss, onDidDismiss, ...rest } = options;

  const handle = mountOverlay<void>(
    (close, container) => (
      <Sheet
        open
        {...rest}
        container={container}
        onClose={() => closeWithReason(close, "mask")}
      />
    ),
    {
      anchor: anchor ?? null,
      escapeClosable: true,
      escapeResult: ESCAPE_SENTINEL,
      canDismiss,
      ...voidCallbacks(onWillDismiss, onDidDismiss, "mask"),
    },
  );

  return voidHandle(handle);
}

/**
 * Show an ActivityView imperatively.
 * 备注: 组件 onClose 不区分点选/取消，统一记 reason="close"（Escape 除外）。
 */
export function showActivityView(
  options: ShowActivityViewOptions,
): OverlayHandle<void> {
  const { anchor, canDismiss, onWillDismiss, onDidDismiss, ...rest } = options;

  const handle = mountOverlay<void>(
    (close, container) => (
      <ActivityView
        open
        {...rest}
        container={container}
        onClose={() => closeWithReason(close, "close")}
      />
    ),
    {
      anchor: anchor ?? null,
      escapeClosable: true,
      escapeResult: ESCAPE_SENTINEL,
      canDismiss,
      ...voidCallbacks(onWillDismiss, onDidDismiss, "close"),
    },
  );

  return voidHandle(handle);
}

/**
 * Show a Notification imperatively. Escape does not close notifications.
 * 备注: 自动消失与点按关闭都记 reason="close"。
 */
export function notify(options: NotifyOptions): OverlayHandle<void> {
  const { anchor, canDismiss, onWillDismiss, onDidDismiss, ...rest } = options;

  const handle = mountOverlay<void>(
    (close, container) => (
      <Notification
        open
        {...rest}
        container={container}
        onClose={() => closeWithReason(close, "close")}
      />
    ),
    {
      anchor: anchor ?? null,
      escapeClosable: false,
      canDismiss,
      ...voidCallbacks(onWillDismiss, onDidDismiss, "close"),
    },
  );

  return voidHandle(handle);
}

/**
 * Show a Menu imperatively. If `anchor` is an Element, its bounding rect is
 * captured immediately and used for appearance detection.
 */
export function showMenu(
  options: ShowMenuOptions,
): CloseablePromise<OverlayResult<MenuItem>> {
  const { anchor, items, width, className, canDismiss, onWillDismiss, onDidDismiss } =
    options;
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
          const chosen = selectedItem ?? (item && typeof item === "object" && "label" in item ? item : null);
          close({ action: chosen, reason: chosen ? "selected" : "mask" });
        }}
      />
    ),
    {
      anchor: anchorElement,
      escapeClosable: true,
      escapeResult: { action: null, reason: "escape" },
      canDismiss,
      onWillDismiss,
      onDidDismiss,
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
    canDismiss,
    onWillDismiss,
    onDidDismiss,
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

  const handle = mountOverlay<void>(
    (close, container) => (
      <Popover
        open
        anchorRect={anchorRect}
        width={width}
        maskClosable={maskClosable}
        className={className}
        container={container}
        onClose={() => closeWithReason(close, "mask")}
      >
        {popoverContent}
      </Popover>
    ),
    {
      anchor: anchorElement,
      escapeClosable: true,
      escapeResult: ESCAPE_SENTINEL,
      canDismiss,
      ...voidCallbacks(onWillDismiss, onDidDismiss, "mask"),
    },
  );

  return voidHandle(handle);
}

// Toast 队列：同一时间只显示一条，后来排队（FIFO）。
let toastQueue: Promise<void> = Promise.resolve();

/**
 * 函数式轻提示：toast("已保存") 一行调用，自动消失，进浮层栈。
 * 返回句柄可提前 close()，closed 在消失后 resolve；
 * 排队中 close() 的 toast 绝不显示、will/did 不触发、closed 立即 resolve。
 */
export function toast(
  message: ReactNode,
  options: ToastOptions = {},
): OverlayHandle<void> {
  const { anchor, canDismiss, onWillDismiss, onDidDismiss, ...rest } = options;
  let handle: OverlayHandle<void> | null = null;
  let cancelled = false;
  let settled = false;
  let resolveClosed!: () => void;
  const closed = new Promise<void>((resolve) => {
    resolveClosed = resolve;
  });

  const finish = () => {
    if (settled) return;
    settled = true;
    resolveClosed();
  };

  toastQueue = toastQueue.then(async () => {
    if (cancelled) {
      finish();
      return;
    }
    handle = mountOverlay<void>(
      (close, container) => (
        <Toast
          open
          {...rest}
          container={container}
          onClose={() => closeWithReason(close, "close")}
        >
          {message}
        </Toast>
      ),
      {
        anchor: anchor ?? null,
        escapeClosable: false,
        canDismiss,
        ...voidCallbacks(onWillDismiss, onDidDismiss, "close"),
      },
    );
    await handle.closed;
    finish();
  });

  return {
    close: () => {
      if (handle) {
        closeWithReason(handle.close, "close");
      } else {
        // 尚未轮到显示：标记取消，绝不显示
        cancelled = true;
        finish();
      }
    },
    closed,
  };
}
