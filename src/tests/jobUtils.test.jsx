import DeadlineBadge from "@/components/DeadlineBadge";
import { resolveCategoryIcon } from "@/lib/categoryIcons";
import { getDeadlineInfo, slugifyCompany } from "@/lib/jobUtils";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("jobUtils", () => {
  it("detects expired, closing soon, and open deadlines", () => {
    const ref = new Date("2026-12-30T10:00:00Z");
    expect(getDeadlineInfo("2026-12-20", ref)).toMatchObject({
      isExpired: true,
      label: "Expired",
    });
    expect(getDeadlineInfo("2027-01-02", ref)).toMatchObject({
      isClosingSoon: true,
      daysRemaining: 3,
      label: "Closing Soon (3d left)",
    });
    expect(getDeadlineInfo("2027-02-01", ref)).toMatchObject({
      isExpired: false,
      isClosingSoon: false,
      label: "Open",
    });
  });

  it("slugifies company names cleanly", () => {
    expect(slugifyCompany("Tech Innovators Inc.")).toBe("tech-innovators-inc");
    expect(slugifyCompany("People First Corp.")).toBe("people-first-corp");
  });

  it("resolves bundled category icons even with legacy /src/assets paths", () => {
    const icon = resolveCategoryIcon(
      "Software Development",
      "/src/assets/category-list-icon/software-development.png"
    );
    expect(typeof icon).toBe("string");
    expect(icon.length).toBeGreaterThan(0);
  });
});

describe("DeadlineBadge", () => {
  it("renders Draft and Closed badges explicitly", () => {
    const { rerender } = render(<DeadlineBadge status="draft" />);
    expect(screen.getByText("Draft")).toBeInTheDocument();

    rerender(<DeadlineBadge status="closed" />);
    expect(screen.getByText("Closed")).toBeInTheDocument();
  });

  it("renders Expired badge for past deadline", () => {
    render(<DeadlineBadge status="open" deadline="2020-01-01" />);
    expect(screen.getByText("Expired")).toBeInTheDocument();
  });
});
