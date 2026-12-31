/**
 * Imperative overlay mount core.
 *
 * The show* functions (see ./show) present overlays from wherever the
 * click happens — no root provider, no context threading. Styles come
 * from the plain CSS :root variables imported once with the library
 * stylesheet, so an imperative popup keeps its styles anywhere; the
 * only per-instance state stamped here is the appearance/contrast
 * attributes (so a wrapper-div dark mode still applies) and the
 * stacking z-index custom property.
 */
import type { ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";

/** Handle returned by imperative overlay calls. */
export interface OverlayHandle<T> {
  /** Close the overlay, resolving `closed` with `result`. Idempotent. */
  close: (result?: T) => void;
  /** Resolves once, when the overlay has closed and unmounted. */
  closed: Promise<T>;
}

/** Options for {@link mountOverlay}. */
export interface MountOverlayOptions {
  /** Element the call is anchored to / originated from, for appearance detection. */
  anchor?: Element | null;
  /** Whether Escape closes this overlay when it is topmost. Default `true`. */
  escapeClosable?: boolean;
  /** Result used when closed via Escape. */
  escapeResult?: unknown;
  /** 关闭守卫：返回 false 或 resolve(false) 时阻止一切关闭路径（mask/Escape/close）。 */
  canDismiss?: () => boolean | Promise<boolean>;
}

interface StackEntry {
  escapeClosable: boolean;
  closeWithEscape: () => void;
}

const OVERLAY_ROOT_CLASS = "ad-overlay-root";
const BASE_Z_INDEX = 2000;
const Z_INDEX_STEP = 10;
const Z_INDEX_PROPERTY = "--ad-overlay-z";
const INHERITED_ATTRIBUTES = [
  "data-ad-appearance",
  "data-ad-contrast",
] as const;

let sharedContainer: HTMLDivElement | null = null;
let nextZIndex = BASE_Z_INDEX;
let escapeListenerAttached = false;
const overlayStack: StackEntry[] = [];

/**
 * Effective value of an appearance attribute: the anchor's closest
 * carrier wins, then the focused element's, then <html>'s own. This
 * keeps dark/contrast working when the app set the attribute on a
 * wrapper element instead of the document root — a body-level portal
 * would otherwise lose it.
 */
function detectAttribute(
  attribute: (typeof INHERITED_ATTRIBUTES)[number],
  anchor: Element | null | undefined,
): string | null {
  const selector = `[${attribute}]`;

  const anchorMatch = anchor?.closest(selector)?.getAttribute(attribute);
  if (anchorMatch) {
    return anchorMatch;
  }

  const activeMatch = document.activeElement
    ?.closest(selector)
    ?.getAttribute(attribute);
  if (activeMatch) {
    return activeMatch;
  }

  const rootMatch = document.documentElement.getAttribute(attribute);
  return rootMatch || null;
}

function applyAppearanceAttributes(
  slot: HTMLElement,
  anchor: Element | null | undefined,
): void {
  for (const attribute of INHERITED_ATTRIBUTES) {
    const value = detectAttribute(attribute, anchor);
    if (value !== null) {
      slot.setAttribute(attribute, value);
    }
  }
}

function ensureSharedContainer(): HTMLDivElement {
  if (!sharedContainer) {
    sharedContainer = document.createElement("div");
    sharedContainer.className = OVERLAY_ROOT_CLASS;
  }
  if (!sharedContainer.isConnected) {
    document.body.appendChild(sharedContainer);
  }
  return sharedContainer;
}

function cleanupContainerIfEmpty(): void {
  if (overlayStack.length === 0) {
    sharedContainer?.remove();
    sharedContainer = null;
    nextZIndex = BASE_Z_INDEX;
  }
}

/**
 * Capture-phase Escape handling: only the topmost imperative overlay
 * closes, and the event never reaches the components' own Escape
 * listeners underneath. A non-closable topmost leaves the event alone.
 */
function handleKeyDown(event: KeyboardEvent): void {
  if (event.key !== "Escape") {
    return;
  }

  const topmost = overlayStack[overlayStack.length - 1];
  if (!topmost || !topmost.escapeClosable) {
    return;
  }

  event.preventDefault();
  event.stopPropagation();
  topmost.closeWithEscape();
}

function syncEscapeListener(): void {
  if (overlayStack.length > 0 && !escapeListenerAttached) {
    document.addEventListener("keydown", handleKeyDown, true);
    escapeListenerAttached = true;
  } else if (overlayStack.length === 0 && escapeListenerAttached) {
    document.removeEventListener("keydown", handleKeyDown, true);
    escapeListenerAttached = false;
  }
}

function removeFromStack(entry: StackEntry): void {
  const index = overlayStack.indexOf(entry);
  if (index !== -1) {
    overlayStack.splice(index, 1);
  }
  syncEscapeListener();
}

function noop(): void {}

/**
 * Imperatively mount an overlay into a dedicated slot inside the
 * shared `.ad-overlay-root` container, without a provider or React
 * context. `render` receives the close function and the slot element
 * to pass as the component's `container` portal target, so appearance
 * attributes and `--ad-overlay-z` inherit into the portal content.
 * Safe to call from outside React; in a non-DOM environment it
 * resolves immediately instead of throwing.
 */
export function mountOverlay<T>(
  render: (close: (result?: T) => void, container: HTMLElement) => ReactNode,
  options?: MountOverlayOptions,
): OverlayHandle<T> {
  if (typeof document === "undefined" || !document.body) {
    // escapeResult is typed unknown in options; callers pass a T.
    const immediateResult = options?.escapeResult as T;
    return {
      close: noop,
      closed: Promise.resolve(immediateResult),
    };
  }

  const container = ensureSharedContainer();
  const slot = document.createElement("div");

  applyAppearanceAttributes(slot, options?.anchor);

  const zIndex = nextZIndex;
  nextZIndex += Z_INDEX_STEP;
  slot.style.setProperty(Z_INDEX_PROPERTY, String(zIndex));

  container.appendChild(slot);

  let resolveClosed!: (value: T) => void;
  const closed = new Promise<T>((resolve) => {
    resolveClosed = resolve;
  });

  let isClosed = false;
  let root: Root | null = null;

  const entry: StackEntry = {
    escapeClosable: options?.escapeClosable ?? true,
    closeWithEscape: () => {
      // escapeResult is typed unknown in options; callers supply a T.
      close(options?.escapeResult as T);
    },
  };

  const close = (result?: T): void => {
    if (isClosed) {
      return;
    }
    // canDismiss 守卫走所有关闭路径；异步守卫期间防重入。
    if (options?.canDismiss) {
      if (dismissCheckPending) return;
      dismissCheckPending = true;
      Promise.resolve()
        .then(() => options.canDismiss!())
        .then((allowed) => {
          dismissCheckPending = false;
          if (allowed) forceClose(result);
        })
        .catch(() => { dismissCheckPending = false; });
      return;
    }
    forceClose(result);
  };

  let dismissCheckPending = false;

  const forceClose = (result?: T): void => {
    if (isClosed) {
      return;
    }
    isClosed = true;

    // Update the stack and Escape listener synchronously so subsequent
    // key events immediately target the underlying overlay.
    removeFromStack(entry);

    const rootToUnmount = root;
    // Defer unmount so closing from inside an overlay click handler
    // never tears down the React tree mid-event.
    queueMicrotask(() => {
      try {
        rootToUnmount?.unmount();
      } finally {
        slot.remove();
        cleanupContainerIfEmpty();
        resolveClosed(result as T);
      }
    });
  };

  overlayStack.push(entry);
  syncEscapeListener();

  try {
    root = createRoot(slot);
    const element = render(close, slot);
    if (!isClosed) {
      root.render(element);
    }
  } catch (error) {
    isClosed = true;
    removeFromStack(entry);
    try {
      root?.unmount();
    } finally {
      slot.remove();
      cleanupContainerIfEmpty();
    }
    throw error;
  }

  return { close, closed };
}
