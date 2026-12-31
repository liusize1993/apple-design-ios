/**
 * Apple Design iOS — iOS/iPadOS 27 移动端组件库（React 19）。
 * 从 @liusize1993/apple-design 27.0.19 拆分，移动端量值与原库一致。
 * 样式只引一次：`import "@liusize1993/apple-design-ios/style.css"`。
 */
import "./base.css";

export { Button } from "./components/Button";
export type { ButtonProps, ButtonVariant, ButtonSize } from "./components/Button";
export { Toggle } from "./components/Toggle";
export type { ToggleProps } from "./components/Toggle";
export { Segmented } from "./components/Segmented";
export type { SegmentedProps, Segment } from "./components/Segmented";
export { Range } from "./components/Range";
export type { RangeProps } from "./components/Range";
export { Stepper } from "./components/Stepper";
export type { StepperProps } from "./components/Stepper";
export { PageControl } from "./components/PageControl";
export type { PageControlProps } from "./components/PageControl";
export { Progressbar } from "./components/Progressbar";
export type { ProgressbarProps, ProgressbarSize } from "./components/Progressbar";

export { Layout } from "./components/Layout";
export type { LayoutProps } from "./components/Layout";
export { List, ListGroup, ListItem } from "./components/List";
export type { ListProps, ListGroupProps, ListItemProps, ListItemSwipeAction, ListItemIcon, ListItemSwipe } from "./components/List";
export { Input } from "./components/Input";
export type { InputProps, InputField } from "./components/Input";
export { Searchbar } from "./components/Searchbar";
export type { SearchbarProps } from "./components/Searchbar";
export { Picker } from "./components/Picker";
export type { PickerProps, PickerOption } from "./components/Picker";
export { ColorPicker } from "./components/ColorPicker";
export type { ColorPickerProps } from "./components/ColorPicker";
export { DateTimePicker } from "./components/DateTimePicker";
export type { DateTimePickerProps } from "./components/DateTimePicker";

export { Dialog } from "./components/Dialog";
export type { DialogProps, DialogAction, DialogInput } from "./components/Dialog";
export { Actions } from "./components/Actions";
export type { ActionsProps } from "./components/Actions";
export { Sheet } from "./components/Sheet";
export type { SheetProps } from "./components/Sheet";
export { Menu } from "./components/Menu";
export type { MenuProps, MenuItem, MenuQuickAction } from "./components/Menu";
export { Popover } from "./components/Popover";
export type { PopoverProps, PopoverVariant } from "./components/Popover";
export { Notification } from "./components/Notification";
export type { NotificationProps } from "./components/Notification";
export { Badge } from "./components/Badge";
export type { BadgeProps, BadgeVariant } from "./components/Badge";
export { Checkbox } from "./components/Checkbox";
export type { CheckboxProps } from "./components/Checkbox";
export { Radio } from "./components/Radio";
export type { RadioProps } from "./components/Radio";
export { Panel, PanelSection, PanelItem } from "./components/Panel";
export type { PanelProps, PanelSectionProps, PanelItemProps } from "./components/Panel";
export { Toast } from "./components/Toast";
export type { ToastProps } from "./components/Toast";
export { EmptyState } from "./components/EmptyState";
export type { EmptyStateProps } from "./components/EmptyState";

export { Tabbar } from "./components/Tabbar";
export type { TabbarProps, TabItem } from "./components/Tabbar";
export { Toolbar } from "./components/Toolbar";
export type { ToolbarProps, ToolbarItem, ToolbarSize } from "./components/Toolbar";
export { Navbar } from "./components/Navbar";
export type { NavbarProps } from "./components/Navbar";



export { useAsyncAction } from "./useAsyncAction";
export { t } from "./i18n";
export type { StringKey } from "./i18n";
export { useResource, mutateResource, setResourceData, invalidateResource } from "./data";
export type { ResourceState, UseResourceOptions } from "./data";

// 函数式浮层：默认弹窗用法，点击处直接调用，不预挂组件、无根 Provider；
// 上面的声明式组件保留为备选。
export {
  showDialog,
  showActions,
  showSheet,
  notify,
  showMenu,
  showPopover,
  toast,
} from "./overlay/show";
export type {
  CloseablePromise,
  ShowDialogOptions,
  ShowActionsOptions,
  ShowSheetOptions,
  NotifyOptions,
  ShowMenuOptions,
  ShowPopoverOptions,
  ToastOptions,
  OverlayResult,
  OverlayCloseReason,
  OverlayDismissCallbacks,
  CanDismiss,
} from "./overlay/show";
export type { OverlayHandle } from "./overlay/mount";
