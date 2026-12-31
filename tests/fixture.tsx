// 备注: 浮层运行时测试夹具，把函数式 API 挂到 window 供 CDP 驱动
import "../src/base.css";
import {
  showAlert, showActionSheet, showSheet, showMenu, showPopover, notify, toast,
} from "../src/overlay/show";

const log: string[] = [];
const scrollCalls: string[] = [];
const origScrollTo = window.scrollTo.bind(window);
window.scrollTo = ((...args: unknown[]) => {
  scrollCalls.push(JSON.stringify(args));
  return (origScrollTo as (...a: unknown[]) => void)(...args);
}) as typeof window.scrollTo;

type W = typeof window & Record<string, unknown>;
const w = window as W;
w.__log = log;
w.__scrollCalls = scrollCalls;
w.__api = { showAlert, showActionSheet, showSheet, showMenu, showPopover, notify, toast };
w.__overlayCount = () => document.querySelectorAll(".ad-overlay-root > div").length;
w.__ready = true;
