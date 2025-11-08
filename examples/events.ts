import { HyprClient } from "../index.ts";

const client = new HyprClient();

client.on("workspace", (data) => {
  console.log("Workspace changed to:", data.workspacename);
});

client.on("message", (data) => {
  console.log("New message received:", data);
});

await client.connect();

