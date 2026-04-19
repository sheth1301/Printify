import { getStatusMeta, isCompletedOrder, normalizeStatus } from "./utils/orderStatus";

describe("order status helpers", () => {
  test("normalizes legacy statuses", () => {
    expect(normalizeStatus("uploaded")).toBe("pending");
    expect(normalizeStatus("collected")).toBe("completed");
  });

  test("returns completed grouping for finished orders", () => {
    expect(isCompletedOrder("completed")).toBe(true);
    expect(isCompletedOrder("cancelled")).toBe(true);
    expect(isCompletedOrder("accepted")).toBe(false);
  });

  test("falls back to pending metadata for unknown statuses", () => {
    expect(getStatusMeta("unknown-status").label).toBe("Pending");
  });
});
