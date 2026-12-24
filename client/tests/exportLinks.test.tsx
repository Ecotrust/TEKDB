import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ExportLinks from "../app/components/export-links";

afterEach(cleanup);

describe("ExportLinks", () => {
  it("shows a try-again toast when an export fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const failing = vi.fn().mockRejectedValue(new Error("network"));
    render(<ExportLinks csvLink={failing} xlsxLink={vi.fn()} />);

    fireEvent.click(screen.getByText(".csv"));

    expect(await screen.findByText(/please try again/i)).toBeTruthy();
    expect(failing).toHaveBeenCalledOnce();
  });

  it("does not show the toast when an export succeeds", async () => {
    const succeeding = vi.fn().mockResolvedValue(undefined);
    render(<ExportLinks csvLink={vi.fn()} xlsxLink={succeeding} />);

    fireEvent.click(screen.getByText(".xls"));

    await vi.waitFor(() => expect(succeeding).toHaveBeenCalledOnce());
    expect(screen.queryByText(/please try again/i)).toBeNull();
  });
});
