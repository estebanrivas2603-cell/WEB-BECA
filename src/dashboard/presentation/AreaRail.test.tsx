import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { areaId } from "../../knowledge-space/index.js";
import type { AreaSummary } from "../hooks/useAreaSummaries.js";
import { AreaRail } from "./AreaRail.js";

const summaries: readonly AreaSummary[] = [
  {
    areaId: areaId("english"),
    name: "Inglés",
    phaseName: "Fundamentos",
    mastered: 3,
    total: 32,
    trust: "trusted",
  },
  {
    areaId: areaId("japanese"),
    name: "Japonés",
    phaseName: "Sistema de escritura",
    mastered: 0,
    total: 5,
    trust: "provisional",
  },
];

describe("AreaRail", () => {
  it("renders one control per area with an accessible label", () => {
    render(<AreaRail summaries={summaries} activeAreaId={areaId("english")} onSelect={() => {}} />);

    expect(screen.getAllByRole("button")).toHaveLength(2);
    expect(
      screen.getByRole("button", { name: /Inglés: Fundamentos, 3 de 32, confiable/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Japonés.*provisional/i })).toBeInTheDocument();
  });

  it("marks the active area as pressed", () => {
    render(<AreaRail summaries={summaries} activeAreaId={areaId("english")} onSelect={() => {}} />);

    expect(screen.getByRole("button", { name: /Inglés/i })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /Japonés/i })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("calls onSelect with the area id when clicked", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<AreaRail summaries={summaries} activeAreaId={areaId("english")} onSelect={onSelect} />);

    await user.click(screen.getByRole("button", { name: /Japonés/i }));

    expect(onSelect).toHaveBeenCalledWith(areaId("japanese"));
  });
});
