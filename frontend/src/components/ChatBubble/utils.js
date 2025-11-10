export function formatTranscriptJSON(media) {
  const transcriptText = media.timestampedText || media.transcription;

  // Split into timestamped segments
  const segments = transcriptText
    .split(/\n\n/)
    .filter(Boolean)
    .map((block) => {
      const match = block.match(/\[(.*?)\]\s*(.*)/s);
      return match
        ? {
            start: match[1].split("→")[0].trim(),
            end: match[1].split("→")[1]?.trim(),
            text: match[2].trim(),
          }
        : { start: "", end: "", text: block.trim() };
    });

  // Prettify timestamps and add summary
  const formatted = {
    file: media.name,
    total_segments: segments.length,
    generated_at: new Date().toLocaleString(),
    summary: {
      total_duration: media.duration ? `${media.duration}s` : "unknown",
      source_type: media.type,
    },
    segments,
  };

  // Pretty-print with indentation
  return JSON.stringify(formatted, null, 2);
}
