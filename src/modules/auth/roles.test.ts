import { describe, expect, it } from "vitest";
import { hasAccess, type SessionUser } from "./roles";

const admin: SessionUser = { id: "1", name: "A", username: "a", role: "admin" };
const employee: SessionUser = { id: "2", name: "E", username: "e", role: "employee" };

describe("hasAccess", () => {
  it("lets anybody through public access", () => {
    expect(hasAccess(null, "public")).toBe(true);
  });

  it("rejects anonymous users for protected access", () => {
    expect(hasAccess(null, "employee")).toBe(false);
    expect(hasAccess(null, "admin")).toBe(false);
  });

  it("lets employees access employee-level only", () => {
    expect(hasAccess(employee, "employee")).toBe(true);
    expect(hasAccess(employee, "admin")).toBe(false);
  });

  it("lets admins access everything", () => {
    expect(hasAccess(admin, "employee")).toBe(true);
    expect(hasAccess(admin, "admin")).toBe(true);
  });
});
