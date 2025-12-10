import { describe, expect, it } from "vitest";
import { testConnection } from "./supabase";

describe("Supabase Connection", () => {
  it("should connect to Supabase and access places table", async () => {
    const connected = await testConnection();
    expect(connected).toBe(true);
  });
});
