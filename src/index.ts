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
export { SegmentedControl } from "./components/SegmentedControl";
export type { SegmentedControlProps, Segment } from "./components/SegmentedControl";
export { Slider } from "./components/Slider";
export type { SliderProps } from "./components/Slider";
export { Stepper } from "./components/Stepper";
export type { StepperProps } from "./components/Stepper";
export { PageControl } from "./components/PageControl";
export type { PageControlProps } from "./components/PageControl";
export { ProgressIndicator } from "./components/ProgressIndicator";
export type { ProgressIndicatorProps, ProgressIndicatorSize } from "./components/ProgressIndicator";

export { Layout } from "./components/Layout";
export type { LayoutProps } from "./components/Layout";
export { List, ListSection, ListRow } from "./components/List";
export type { ListProps, ListSectionProps, ListRowProps, ListRowSwipeAction, ListRowIcon, ListRowSwipe } from "./components/List";
export { TextField } from "./components/TextField";
export type { TextFieldProps, TextFieldInput } from "./components/TextField";
export { SearchField } from "./components/SearchField";
export type { SearchFieldProps } from "./components/SearchField";
export { Picker } from "./components/Picker";
export type { PickerProps, PickerOption } from "./components/Picker";
export { ColorPicker } from "./components/ColorPicker";
export type { ColorPickerProps } from "./components/ColorPicker";
export { DateTimePicker } from "./components/DateTimePicker";
export type { DateTimePickerProps } from "./components/DateTimePicker";
export { FaceID } from "./components/FaceID";
export type { FaceIDProps } from "./components/FaceID";
export { Keyboard } from "./components/Keyboard";
export type { KeyboardProps } from "./components/Keyboard";
export { ProductBezel } from "./components/ProductBezel";
export type { ProductBezelProps, ProductBezelColor, ProductBezelVariant } from "./components/ProductBezel";

export { Alert } from "./components/Alert";
export type { AlertProps, AlertAction, AlertInput } from "./components/Alert";
export { ActionSheet } from "./components/ActionSheet";
export type { ActionSheetProps } from "./components/ActionSheet";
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
export { Sidebar, SidebarSection, SidebarItem } from "./components/Sidebar";
export type { SidebarProps, SidebarSectionProps, SidebarItemProps } from "./components/Sidebar";
export { Toast } from "./components/Toast";
export type { ToastProps } from "./components/Toast";
export { EmptyState } from "./components/EmptyState";
export type { EmptyStateProps } from "./components/EmptyState";
export { ActivityView } from "./components/ActivityView";
export type { ActivityViewProps } from "./components/ActivityView";

export { TabBar } from "./components/TabBar";
export type { TabBarProps, TabItem } from "./components/TabBar";
export { Toolbar } from "./components/Toolbar";
export type { ToolbarProps, ToolbarItem, ToolbarSize } from "./components/Toolbar";
export { NavigationBar } from "./components/NavigationBar";
export type { NavigationBarProps } from "./components/NavigationBar";



export { useAsyncAction } from "./useAsyncAction";
export { t } from "./i18n";
export type { StringKey } from "./i18n";
export { useResource, mutateResource, setResourceData, invalidateResource } from "./data";
export type { ResourceState, UseResourceOptions } from "./data";

// 函数式浮层：默认弹窗用法，点击处直接调用，不预挂组件、无根 Provider；
// 上面的声明式组件保留为备选。
export {
  showAlert,
  showActionSheet,
  showSheet,
  showActivityView,
  notify,
  showMenu,
  showPopover,
  toast,
} from "./overlay/show";
export type {
  CloseablePromise,
  ShowAlertOptions,
  ShowActionSheetOptions,
  ShowSheetOptions,
  ShowActivityViewOptions,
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
