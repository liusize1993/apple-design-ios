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
export function showAlert(options: ShowAlertOptions): CloseablePromise<AlertAction | null> {
  const { anchor, ...rest } = options;
  let selectedAction: AlertAction | null = null;

  const handle = mountOverlay<AlertAction | null>(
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
          close(selectedAction ?? action ?? null);
        }}
      />
    ),
    {
      anchor: anchor ?? null,
      escapeClosable: true,
      escapeResult: null,
    },
  );

  const closeable = handle.closed as CloseablePromise<AlertAction | null>;
  closeable.close = (result: AlertAction | null = null) => {
    handle.close(result);
  };

  return closeable;
}

/**
 * Show an action sheet and resolve with the selected action or null on dismiss.
 */
export function showActionSheet(
  options: ShowActionSheetOptions,
): CloseablePromise<ActionSheetAction | null> {
  const { anchor, ...rest } = options;
  let selectedAction: ActionSheetAction | null = null;

  const handle = mountOverlay<ActionSheetAction | null>(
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
          close(selectedAction ?? action ?? null);
        }}
      />
    ),
    {
      anchor: anchor ?? null,
      escapeClosable: true,
      escapeResult: null,
    },
  );

  const closeable = handle.closed as CloseablePromise<ActionSheetAction | null>;
  closeable.close = (result: ActionSheetAction | null = null) => {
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
export function showMenu(options: ShowMenuOptions): CloseablePromise<MenuItem | null> {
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

  const handle = mountOverlay<MenuItem | null>(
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
          close(selectedItem ?? item ?? null);
        }}
      />
    ),
    {
      anchor: anchorElement,
      escapeClosable: true,
      escapeResult: null,
    },
  );

  const closeable = handle.closed as CloseablePromise<MenuItem | null>;
  closeable.close = (result: MenuItem | null = null) => {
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
