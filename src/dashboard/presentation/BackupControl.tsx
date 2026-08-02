/**
 * Signed backup surface. Progress is the only irrecoverable data in the system, so an
 * export button that stays hidden is a design defect: the learner needs a one-click way
 * to grab it, and a one-click way to bring it back. The bytes are already signed by
 * file-export; this component only wires the buttons.
 *
 * The active goal id rides in the same signed envelope: without it, restoring on another
 * machine loses the objective. App owns the goal id (it lives in localStorage), so it
 * passes the current value in and receives the restored one back through onGoalRestored.
 *
 * Every action ends with an aria-live status message — silence after a click is the
 * failure mode the export flow must never have.
 */

import { useState } from "react";
import type { ProgressRepository } from "../../progress/data/progress-repository.js";
import { downloadBlob } from "../../shared/ui/downloadBlob.js";

type Props = {
  readonly repository: ProgressRepository;
  readonly activeGoalId?: string;
  readonly onGoalRestored?: (goalId: string | undefined) => void;
};

const BACKUP_FILENAME = "learning-os-backup.json";

export const BackupControl = ({
  repository,
  activeGoalId,
  onGoalRestored,
}: Props): React.ReactElement => {
  const [status, setStatus] = useState<string>("");

  const onDownload = async (): Promise<void> => {
    try {
      const extras = activeGoalId === undefined ? undefined : { goalId: activeGoalId };
      const blob = await repository.export(extras);
      downloadBlob(blob, BACKUP_FILENAME);
      setStatus("Respaldo descargado.");
    } catch (error) {
      setStatus(`Fallo al descargar el respaldo: ${String(error)}`);
    }
  };

  const onRestore = async (event: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0];
    if (file === undefined) return;
    try {
      const result = await repository.import(file);
      if (result.ok) {
        onGoalRestored?.(result.value.goalId);
        setStatus(`Respaldo restaurado: área ${result.value.progress.areaId}.`);
      } else {
        setStatus(`Respaldo rechazado: ${result.error.kind}.`);
      }
    } catch (error) {
      setStatus(`Fallo al restaurar: ${String(error)}`);
    } finally {
      // Reset so the same file can be re-selected if the user needs to retry.
      event.target.value = "";
    }
  };

  return (
    <div className="backup-control">
      <button type="button" onClick={() => void onDownload()}>
        Descargar respaldo
      </button>

      <label className="backup-restore">
        <span>Restaurar respaldo</span>
        <input
          type="file"
          accept="application/json"
          aria-label="Restaurar respaldo"
          onChange={(event) => void onRestore(event)}
        />
      </label>

      <p role="status" aria-live="polite" className="backup-status">
        {status}
      </p>
    </div>
  );
};
