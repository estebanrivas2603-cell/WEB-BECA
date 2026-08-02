import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MEXT_2028 } from "../../areas/english/goals.js";
import { areaId } from "../../knowledge-space/index.js";
import type { ProgressRepository } from "../../progress/data/progress-repository.js";
import { emptyProgress } from "../../progress/index.js";
import { ok } from "../../shared/result/index.js";
import { StatusBar } from "./StatusBar.js";

const repository: ProgressRepository = {
  load: vi.fn().mockResolvedValue(ok(emptyProgress(areaId("english"), "english@0.1.0"))),
  save: vi.fn().mockResolvedValue(ok(undefined)),
  export: vi.fn().mockResolvedValue(new Blob(["{}"], { type: "application/json" })),
  import: vi.fn().mockResolvedValue(ok(emptyProgress(areaId("english"), "english@0.1.0"))),
};

describe("StatusBar", () => {
  it("shows the active area's phase, completion and trust", () => {
    render(
      <StatusBar
        areaName="Inglés"
        phaseName="Fundamentos"
        phaseGoal="Formar oraciones simples"
        mastered={3}
        total={32}
        trust="trusted"
        pace={undefined}
        repository={repository}
        goals={[MEXT_2028]}
        activeGoalId={undefined}
        onSelectGoal={() => {}}
      />,
    );

    expect(screen.getByRole("heading", { name: "Fundamentos" })).toBeInTheDocument();
    expect(screen.getByText("3/32")).toBeInTheDocument();
    expect(screen.getByText(/confiable/i)).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });

  it("folds the goal selector into the menu", () => {
    render(
      <StatusBar
        areaName="Inglés"
        phaseName="Fundamentos"
        phaseGoal=""
        mastered={0}
        total={5}
        trust="provisional"
        repository={repository}
        goals={[MEXT_2028]}
        activeGoalId={undefined}
        onSelectGoal={() => {}}
      />,
    );

    expect(screen.getByRole("option", { name: /MEXT 2028/i })).toBeInTheDocument();
    expect(screen.getByText(/provisional/i)).toBeInTheDocument();
  });
});
