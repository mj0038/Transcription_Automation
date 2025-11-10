import { parseSSEStream } from "../utils/streamParser";
import { logInfo, logError } from "../utils/logger";

/**
 * Start job → get job_id
 */
export async function createTranscriptionJob({ BACKEND_URL, file, input }) {
  const formData = new FormData();
  if (file) formData.append("file", file);
  else if (input) formData.append("url", input);
  else throw new Error("No input source provided");

  logInfo("[API] Creating transcription job...");
  const res = await fetch(`${BACKEND_URL}/api/transcribe_stream/`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) logError(`[API] Job creation failed: ${res.statusText}`);
  const data = await res.json();
  logInfo(`🆔 [API] Received job_id: ${data.job_id}`);
  return data.job_id;
}

/**
 * Stream transcription via SSE
 */
export async function streamTranscription({
  BACKEND_URL,
  jobId,
  signal,
  onEvent,
}) {
  try {
    logInfo(`[API] Opening SSE stream for job ${jobId}...`);
    const response = await fetch(
      `${BACKEND_URL}/api/transcribe_stream/stream/${jobId}`,
      { method: "GET", signal }
    );

    if (!response.ok) {
      logError(`[API] SSE request failed: ${response.statusText}`);
      return;
    }

    logInfo("🔗 [API] Connected to SSE stream. Waiting for events...");
    await parseSSEStream(response, (eventType, data) => {
      logInfo(`[SSE EVENT] ${eventType}: ${JSON.stringify(data)}`);
      onEvent(eventType, data);
    });

    logInfo("[API] SSE stream finished cleanly.");
  } catch (err) {
    if (err.name === "AbortError") {
      logInfo("[API] Transcription aborted by user.");
      return;
    }
    logError("[API] Transcription stream failed:", err);
    throw err;
  }
}

/**
 * Cancel transcription job
 */
export async function cancelTranscription({ BACKEND_URL, jobId }) {
  try {
    logInfo(`[API] Sending cancel for job ${jobId}...`);
    const res = await fetch(
      `${BACKEND_URL}/api/transcribe_stream/cancel/${jobId}`,
      { method: "POST" }
    );

    const data = await res.json();
    logInfo(`[API] Cancel acknowledged by server: ${JSON.stringify(data)}`);
    return data;
  } catch (err) {
    logError("[API] Cancel request failed:", err);
  }
}
