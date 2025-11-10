import { logInfo, logError } from "./logger";

export async function parseSSEStream(response, onEvent) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  logInfo("📡 [Parser] Starting to read SSE stream...");

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        logInfo("📡 [Parser] SSE stream closed by server.");
        break;
      }

      const chunk = decoder.decode(value, { stream: true });
      logInfo(`🧩 [Parser] Received chunk: ${chunk}`);
      buffer += chunk;

      const events = buffer.split("\n\n");
      buffer = events.pop();

      for (const evt of events) {
        const lines = evt.split("\n");
        let eventType = "message";
        let dataStr = "";

        for (const line of lines) {
          if (line.startsWith("event:")) eventType = line.slice(6).trim();
          if (line.startsWith("data:")) dataStr += line.slice(5).trim();
        }

        logInfo(`🔍 [Parser] Event type: ${eventType}, raw data: ${dataStr}`);

        if (dataStr) {
          try {
            const data = JSON.parse(dataStr);
            onEvent(eventType, data);
          } catch (e) {
            logError("⚠️ [Parser] Invalid SSE JSON:", dataStr, e);
          }
        }
      }
    }
    logInfo("✅ [Parser] SSE stream fully parsed.");
  } catch (err) {
    logError("❌ [Parser] Error reading SSE stream:", err);
    throw err;
  }
}
