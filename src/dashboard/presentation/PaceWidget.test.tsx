import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Pace } from "../../recommendation/index.js";
import { PaceWidget } from "./PaceWidget.js";

const base: Pace = {
  remaining: 10,
  daysLeft: 20,
  requiredPerDay: 0.5,
  actualPerDay: 1,
  onTrack: true,
};

describe("PaceWidget", () => {
  it("renders nothing without a pace", () => {
    const { container } = render(<PaceWidget pace={undefined} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("says on track when the learner keeps up, showing whole days left", () => {
    render(<PaceWidget pace={{ ...base, onTrack: true, remaining: 10, daysLeft: 20.9 }} />);
    expect(screen.getByText(/al día/i)).toBeInTheDocument();
    // daysLeft is fractional in the domain but must render as a whole number.
    expect(screen.getByText(/20 días/)).toBeInTheDocument();
  });

  it("says behind when the actual rate is below the required rate", () => {
    render(
      <PaceWidget pace={{ ...base, onTrack: false, actualPerDay: 0.1, requiredPerDay: 0.5 }} />,
    );
    expect(screen.getByText(/atrasado/i)).toBeInTheDocument();
  });

  it("celebrates a completed goal regardless of rate", () => {
    render(<PaceWidget pace={{ ...base, remaining: 0, onTrack: true }} />);
    expect(screen.getByText(/completo/i)).toBeInTheDocument();
  });

  it("flags a passed deadline instead of showing infinity", () => {
    render(
      <PaceWidget
        pace={{
          ...base,
          remaining: 5,
          daysLeft: 0,
          requiredPerDay: Number.POSITIVE_INFINITY,
          onTrack: false,
        }}
      />,
    );
    expect(screen.getByText(/límite/i)).toBeInTheDocument();
    expect(screen.queryByText(/Infinity/)).not.toBeInTheDocument();
  });
});
