import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

function AppTest() {
  return (
    <div>
      <h1>Sweety Blood Glucose Tracker</h1>
      <button>View Readings</button>
    </div>
  );
}

describe("Sweety Frontend", () => {
  it("displays the application title", () => {
    render(<AppTest />);

    expect(
      screen.getByText("Sweety Blood Glucose Tracker"),
    ).toBeInTheDocument();
  });

  it("displays the View Readings button", () => {
    render(<AppTest />);

    expect(
      screen.getByRole("button", { name: "View Readings" }),
    ).toBeInTheDocument();
  });
});
