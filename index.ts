import path from "path";
import { EventEmitter } from "events";

export function getSocketBasePath(): string {
  const his = process.env.HYPRLAND_INSTANCE_SIGNATURE;
  if (!his) {
    throw new Error("HYPRLAND_INSTANCE_SIGNATURE is not defined");
  }

  const runtimeDir = process.env.XDG_RUNTIME_DIR;
  if (!runtimeDir) {
    throw new Error("XDG_RUNTIME_DIR is not defined");
  }

  return path.join(runtimeDir, "hypr", his);
}

// RPC socket
export function getSocketPath(): string {
  return path.join(getSocketBasePath(), ".socket.sock");
}

// Event socket
export function getSocket2Path(): string {
  return path.join(getSocketBasePath(), ".socket2.sock");
}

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

class TypedEventEmitter<T extends Record<string, any>> {
  private emitter = new EventEmitter();

  on<K extends keyof T>(event: K, listener: (data: T[K]) => void): this {
    this.emitter.on(event as string, listener);
    return this;
  }

  once<K extends keyof T>(event: K, listener: (data: T[K]) => void): this {
    this.emitter.once(event as string, listener);
    return this;
  }

  emit<K extends keyof T>(event: K, data: T[K]): boolean {
    return this.emitter.emit(event as string, data);
  }

  off<K extends keyof T>(event: K, listener: (data: T[K]) => void): this {
    this.emitter.off(event as string, listener);
    return this;
  }

  removeAllListeners<K extends keyof T>(event?: K): this {
    this.emitter.removeAllListeners(event as string);
    return this;
  }
}

export class HyprClient extends TypedEventEmitter<IPCEvents> {
  private socket: Awaited<ReturnType<typeof Bun.connect>> | null = null;
  private buffer = "";

  constructor() {
    super();
  }

  async connect() {
    try {
      this.socket = await Bun.connect({
        unix: getSocket2Path(),
        socket: {
          data: (_socket, data) => {
            this.buffer += data.toString();

            let newlineIndex: number;
            while ((newlineIndex = this.buffer.indexOf("\n")) != -1) {
              const message = this.buffer.slice(0, newlineIndex);
              this.buffer = this.buffer.slice(newlineIndex + 1);

              if (message.trim()) {
                this.handleMessage(message);
              }
            }
          }
        }
      });
    } catch (error) {
      console.error("Failed to connect to Hyprland event socket:", error);
      throw (error);
    }
  }

  private handleMessage(message: string) {
    const [eventName, ...eventArgs] = message.split(">>");

    if (!eventName) return;

    const eventData = eventArgs ? eventArgs.join(">>").split(",") : [];

    this.emit("message", { name: eventName, args: eventData });

    try {
      const parsed = this.parseEvent(eventName, eventData);
      if (parsed) {
        this.emit(parsed.event as keyof IPCEvents, parsed.data);
      }
    } catch (error) {
      console.error("Failed to parse event:", error);
    }
  }

  private parseEvent(eventName: string, data: string[]): { event: keyof IPCEvents, data: any } | null {
    switch (eventName) {
      case "workspace":
        return {
          event: "workspace",
          data: { workspacename: data[0] }
        };

      case "workspacev2":
        return {
          event: "workspacev2",
          data: { workspaceid: data[0], workspacename: data[1] }
        };

      case "focusedmon":
        return {
          event: "focusedmon",
          data: { monname: data[0], workspacename: data[1] }
        };

      case "focusedmonv2":
        return {
          event: "focusedmonv2",
          data: { monname: data[0], workspaceid: data[1] }
        };

      case "activewindow":
        return {
          event: "activewindow",
          data: { windowclass: data[0], windowtitle: data[1] }
        };

      case "activewindowv2":
        return {
          event: "activewindowv2",
          data: { windowaddress: data[0] }
        };

      case "fullscreen":
        return {
          event: "fullscreen",
          data: { fullscreen: data[0] === "1" }
        };

      case "monitorremoved":
        return {
          event: "monitorremoved",
          data: { monitorname: data[0] }
        };

      case "monitorremovedv2":
        return {
          event: "monitorremovedv2",
          data: {
            monitorid: data[0],
            monitorname: data[1],
            monitordescription: data.slice(2).join(",")
          }
        };

      case "monitoradded":
        return {
          event: "monitoradded",
          data: { monitorname: data[0] }
        };

      case "monitoraddedv2":
        return {
          event: "monitoraddedv2",
          data: {
            monitorid: data[0],
            monitorname: data[1],
            monitordescription: data[2],
          }
        };

      case "createworkspace":
        return {
          event: "createworkspace",
          data: { workspacename: data[0] }
        };

      case "createworkspacev2":
        return {
          event: "createworkspacev2",
          data: { workspaceid: data[0], workspacename: data[1] }
        };

      case "destroyworkspace":
        return {
          event: "destroyworkspace",
          data: { workspacename: data[0] }
        };

      case "destroyworkspacev2":
        return {
          event: "destroyworkspacev2",
          data: { workspaceid: data[0], workspacename: data[1] }
        };

      case "moveworkspace":
        return {
          event: "moveworkspace",
          data: { workspacename: data[0], monname: data[1] }
        };

      case "moveworkspacev2":
        return {
          event: "moveworkspacev2",
          data: { workspaceid: data[0], workspacename: data[1], monname: data[2] }
        };

      case "renameworkspace":
        return {
          event: "renameworkspace",
          data: { workspaceid: data[0], newname: data[1] }
        };

      case "activespecial":
        return {
          event: "activespecial",
          data: { workspacename: data[0], monname: data[1] }
        };

      case "activespecialv2":
        return {
          event: "activespecialv2",
          data: { workspaceid: data[0], workspacename: data[1], monname: data[2] }
        };

      case "activelayout":
        return {
          event: "activelayout",
          data: { keyboardname: data[0], layoutname: data[1] }
        };

      case "openwindow":
        return {
          event: "openwindow",
          data: {
            windowaddress: data[0],
            workspacename: data[1],
            windowclass: data[2],
            windowtitle: data[3],
          }
        };

      case "closewindow":
        return {
          event: "closewindow",
          data: { windowaddress: data[0] }
        };

      case "movewindow":
        return {
          event: "movewindow",
          data: { windowaddress: data[0], workspacename: data[1] }
        };

      case "movewindowv2":
        return {
          event: "movewindowv2",
          data: { windowaddress: data[0], workspaceid: data[1], workspacename: data[2] }
        };

      case "openlayer":
        return {
          event: "openlayer",
          data: { namespace: data[0] }
        };

      case "closelayer":
        return {
          event: "closelayer",
          data: { namespace: data[0] }
        };

      case "submap":
        return {
          event: "submap",
          data: { submapname: data[0] }
        };

      case "changefloatingmode":
        return {
          event: "changefloatingmode",
          data: { windowaddress: data[0], floating: data[1] === "1" }
        };

      case "urgent":
        return {
          event: "urgent",
          data: { windowaddress: data[0] }
        };

      case "screencast":
        return {
          event: "screencast",
          data: { state: data[0] === "1", owner: data[1] }
        };

      case "windowtitle":
        return {
          event: "windowtitle",
          data: { windowaddress: data[0] }
        };

      case "windowtitlev2":
        return {
          event: "windowtitlev2",
          data: { windowaddress: data[0], windowtitle: data[1] }
        };

      case "togglegroup":
        return {
          event: "togglegroup",
          data: { state: data[0] === "1", windowaddresses: data[1] }
        };

      case "moveintogroup":
        return {
          event: "moveintogroup",
          data: { windowaddress: data[0] }
        };

      case "moveoutofgroup":
        return {
          event: "moveoutofgroup",
          data: { windowaddress: data[0] }
        };

      case "ignoregrouplock":
        return {
          event: "ignoregrouplock",
          data: { state: data[0] === "1" }
        };

      case "lockgroups":
        return {
          event: "lockgroups",
          data: { state: data[0] === "1" }
        };

      case "configreloaded":
        return {
          event: "configreloaded",
          data: {}
        };

      case "pin":
        return {
          event: "pin",
          data: { windowaddress: data[0], pinstate: data[1] === "1" }
        };

      case "minimized":
        return {
          event: "minimized",
          data: { windowaddress: data[0], minimized: data[1] === "1" }
        };

      case "bell":
        return {
          event: "bell",
          data: { windowaddress: data[0] || "" }
        };

      default:
        console.warn(`Unknown event: ${eventName}`);
        return null;
    }
  }

  end() {
    if (this.socket) {
      this.socket.end();
      this.socket = null;
    }
  }
}

