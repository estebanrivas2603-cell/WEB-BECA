/**
 * Progress serialization. Progress is plain arrays, so JSON is lossless — this is the
 * single place that assumption lives, guarded by a round-trip test. Integrity is checked
 * separately (checkIntegrity) after load; this layer only moves bytes.
 */

import type { Progress } from "../domain/types.js";

export const serializeProgress = (progress: Progress): string => JSON.stringify(progress);

export const deserializeProgress = (json: string): Progress => JSON.parse(json) as Progress;
