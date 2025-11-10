// src/hooks/useTranscribeStream.js
import { useCallback } from "react";
import {
  createTranscriptionJob,
  streamTranscription,
} from "../api/transcribeService";

export default function useTranscribeStream(BACKEND_URL, onUpdateMedia) {
  /** Create a new backend job */
  const createJob = async ({ file, input }) => {
    console.log("[Stream] 🆕 Creating transcription job...");
    const jobId = await createTranscriptionJob({ BACKEND_URL, file, input });
    console.log(`[Stream] Job created: ${jobId}`);
    return jobId;
  };

  /** Handle incoming SSE stream events */
  const startStreaming = async ({ jobId, index, controller, startTime }) => {
    console.log(`[Stream] 📡 Starting SSE for job ${jobId}`);

    await streamTranscription({
      BACKEND_URL,
      jobId,
      signal: controller.signal,
      onEvent: (eventType, data) => {
        console.log(`[Stream] 🔹 Event: ${eventType}`, data);

        switch (eventType) {
          case "progress": {
            const partialText = data.partial_text
              ? data.partial_text.replace(/\. /g, ".\n")
              : "";

            onUpdateMedia(index, (prev) => ({
              ...prev,
              progress: data.progress,
              transcription: (prev.transcription || "") + partialText,
            }));
            break;
          }

          case "done": {
            const endTime = Date.now();
            const totalTimeSec = ((endTime - startTime) / 1000).toFixed(2);

            onUpdateMedia(index, (prev) => ({
              ...prev,
              loading: false,
              progress: 100,
              transcription: data.text,
              timestampedText:
                data.segments
                    ?.map(
                    (s) =>
                        `<span class="timestamp">[${s.start.toFixed(1)}s → ${s.end.toFixed(
                        1
                        )}s]</span> ${s.text.trim()}`
                    )
                    .join("<br/><br/>") || "",

              duration: data.duration, // backend audio duration
              processingTime: totalTimeSec, // frontend processing duration
            }));

            console.log(
              `[Stream] Job ${jobId} finished. ⏱️ Total time: ${totalTimeSec}s`
            );
            break;
          }

          case "cancelled":
            onUpdateMedia(index, (prev) => ({
              ...prev,
              loading: false,
              transcription: "Transcription stopped by user.",
            }));
            console.log(`[Stream] Job ${jobId} cancelled.`);
            break;

          default:
            console.warn(`[Stream] Unknown event: ${eventType}`);
        }
      },
    });
  };

  /** Start the stream lifecycle (create + listen) */
  const startStream = useCallback(
    async ({ file, input, index, onAbortRef, jobIdRef }) => {
      const controller = new AbortController();
      onAbortRef.current = controller;

      try {
        const jobId = await createJob({ file, input });
        jobIdRef.current = jobId;

        // Start timing from when stream begins
        const startTime = Date.now();

        await startStreaming({ jobId, index, controller, startTime });
      } catch (err) {
        console.error("[Stream] Error:", err);
        onUpdateMedia(index, (prev) => ({
          ...prev,
          loading: false,
          progress: 0,
          transcription:
            (prev.transcription || "") +
            "\n\n" +
            err.name === "AbortError"
              ? "Transcription stopped by user."
              : `❌ ${err.message}`,
        }));
      }
    },
    [BACKEND_URL, onUpdateMedia]
  );

  return { startStream };
}
