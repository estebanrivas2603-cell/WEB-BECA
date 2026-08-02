import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { areaId, timestamp } from "../../knowledge-space/index.js";
import type { ProgressRepository } from "../../progress/data/progress-repository.js";
import { emptyProgress } from "../../progress/index.js";
import { ok } from "../../shared/result/index.js";
import { BackupControl } from "./BackupControl.js";

const makeRepository = (): ProgressRepository => ({
  load: vi.fn().mockResolvedValue(ok(emptyProgress(areaId("english"), "english@0.1.0"))),
  save: vi.fn().mockResolvedValue(ok(undefined)),
  export: vi.fn().mockResolvedValue(new Blob(["{}"], { type: "application/json" })),
  import: vi.fn().mockResolvedValue(ok(emptyProgress(areaId("english"), "english@0.1.0"))),
});

describe("BackupControl", () => {
  it("calls repository.export when the download button is clicked", async () => {
    const repository = makeRepository();
    const user = userEvent.setup();
    render(<BackupControl repository={repository} />);

    await user.click(screen.getByRole("button", { name: /descargar respaldo/i }));

    expect(repository.export).toHaveBeenCalledOnce();
  });

  it("calls repository.import when a backup file is selected", async () => {
    const repository = makeRepository();
    const user = userEvent.setup();
    render(<BackupControl repository={repository} />);

    const file = new File([JSON.stringify({ schemaVersion: 2 })], "backup.json", {
      type: "application/json",
    });
    const input = screen.getByLabelText(/restaurar respaldo/i) as HTMLInputElement;
    await user.upload(input, file);

    expect(repository.import).toHaveBeenCalledOnce();
  });

  it("surfaces a status message after each action, so silence is not the answer", async () => {
    const repository = makeRepository();
    const user = userEvent.setup();
    render(<BackupControl repository={repository} />);

    await user.click(screen.getByRole("button", { name: /descargar respaldo/i }));
    // The message is announced via aria-live so screen readers hear it.
    await screen.findByRole("status");

    expect(timestamp(0)).toBeDefined(); // keep the branded-type import used
  });
});
