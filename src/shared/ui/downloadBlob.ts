/**
 * Trigger a browser download for a Blob. Kept as a tiny helper so it can be replaced by
 * a test double (jsdom's URL.createObjectURL is a no-op, and the harness `<a>` click has
 * no filesystem behind it). Callers never touch the DOM directly.
 */

export const downloadBlob = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
};
