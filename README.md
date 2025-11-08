# hypc
A typesafe bun client for hyprland IPC

## Intallation
```bash
bun install @ellg/hypc
```

## Usage
```typescript
import { HyprClient } from "@ellg/hypc";

const client = new HyprClient();

client.on("workspace", (data) => {
  // do things with typed event data
});

await client.connect();
```

## Supported Events
```typescript
export type IPCEvents = {
  message: { name: string, args: string[] },
  /** Emitted on workspace change. Is emitted ONLY when a user requests a workspace change, and is not emitted on mouse movements */
  workspace: { workspacename: string },
  /** Emitted on workspace change. Is emitted ONLY when a user requests a workspace change, and is not emitted on mouse movements */
  workspacev2: { workspaceid: string, workspacename: string },
  /** Emitted on the active monitor being changed */
  focusedmon: { monname: string, workspacename: string },
  /** Emitted on the active monitor being changed */
  focusedmonv2: { monname: string, workspaceid: string },
  /** Emitted on the active window being changed */
  activewindow: { windowclass: string, windowtitle: string },
  /** Emitted on the active window being changed */
  activewindowv2: { windowaddress: string },
  /** Emitted when a fullscreen status of a window changes */
  fullscreen: { fullscreen: boolean },
  /** Emitted when a monitor is removed (disconnected) */
  monitorremoved: { monitorname: string },
  /** Emitted when a monitor is removed (disconnected) */
  monitorremovedv2: { monitorid: string, monitorname: string, monitordescription: string },
  /** Emitted when a monitor is added (connected) */
  monitoradded: { monitorname: string },
  /** Emitted when a monitor is added (connected) */
  monitoraddedv2: { monitorid: string, monitorname: string, monitordescription: string },
  /** Emitted when a workspace is created */
  createworkspace: { workspacename: string },
  /** Emitted when a workspace is created */
  createworkspacev2: { workspaceid: string, workspacename: string },
  /** Emitted when a workspace is destroyed */
  destroyworkspace: { workspacename: string },
  /** Emitted when a workspace is destroyed */
  destroyworkspacev2: { workspaceid: string, workspacename: string },
  /** Emitted when a workspace is moved to a different monitor */
  moveworkspace: { workspacename: string, monname: string },
  /** Emitted when a workspace is moved to a different monitor */
  moveworkspacev2: { workspaceid: string, workspacename: string, monname: string },
  /** Emitted when a workspace is renamed */
  renameworkspace: { workspaceid: string, newname: string },
  /** Emitted when the special workspace opened in a monitor changes (closing results in an empty workspacename) */
  activespecial: { workspacename: string, monname: string },
  /** Emitted when the special workspace opened in a monitor changes (closing results in empty workspaceid and workspacename values) */
  activespecialv2: { workspaceid: string, workspacename: string, monname: string },
  /** Emitted on a layout change of the active keyboard */
  activelayout: { keyboardname: string, layoutname: string },
  /** Emitted when a window is opened */
  openwindow: { windowaddress: string, workspacename: string, windowclass: string, windowtitle: string },
  /** Emitted when a window is closed */
  closewindow: { windowaddress: string },
  /** Emitted when a window is moved to a workspace */
  movewindow: { windowaddress: string, workspacename: string },
  /** Emitted when a window is moved to a workspace */
  movewindowv2: { windowaddress: string, workspaceid: string, workspacename: string },
  /** Emitted when a layerSurface is mapped */
  openlayer: { namespace: string },
  /** Emitted when a layerSurface is unmapped */
  closelayer: { namespace: string },
  /** Emitted when a keybind submap changes. Empty means default */
  submap: { submapname: string },
  /** Emitted when a window changes its floating mode */
  changefloatingmode: { windowaddress: string, floating: boolean },
  /** Emitted when a window requests an urgent state */
  urgent: { windowaddress: string },
  /** Emitted when a screencopy state of a client changes. Keep in mind there might be multiple separate clients. Owner is 0 - monitor share, 1 - window share */
  screencast: { state: boolean, owner: string },
  /** Emitted when a window title changes */
  windowtitle: { windowaddress: string },
  /** Emitted when a window title changes */
  windowtitlev2: { windowaddress: string, windowtitle: string },
  /** Emitted when togglegroup command is used. State indicates toggle status (false = group destroyed, true = group created), windowaddresses contains one or more window addresses */
  togglegroup: { state: boolean, windowaddresses: string[] },
  /** Emitted when the window is merged into a group */
  moveintogroup: { windowaddress: string },
  /** Emitted when the window is removed from a group */
  moveoutofgroup: { windowaddress: string },
  /** Emitted when ignoregrouplock is toggled */
  ignoregrouplock: { state: boolean },
  /** Emitted when lockgroups is toggled */
  lockgroups: { state: boolean },
  /** Emitted when the config is done reloading */
  configreloaded: {},
  /** Emitted when a window is pinned or unpinned */
  pin: { windowaddress: string, pinstate: boolean },
  /** Emitted when an external taskbar-like app requests a window to be minimized */
  minimized: { windowaddress: string, minimized: boolean },
  /** Emitted when an app requests to ring the system bell via xdg-system-bell-v1. Window address parameter may be empty */
  bell: { windowaddress: string },
};
```
```
```
