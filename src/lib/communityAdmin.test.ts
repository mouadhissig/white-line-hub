import { AdminBody, validAdminKey } from "../../supabase/functions/moderate-community/validation";

describe("story admin authorization", () => {
  it("requires the correct server-held password", () => {
    expect(validAdminKey("wrong", "test-password")).toBe(false);
    expect(validAdminKey("test-password", "test-password")).toBe(true);
    expect(validAdminKey("", undefined)).toBe(false);
  });
  it("requires a password and specific story ID for deletion", () => {
    const id = "aabbccdd-1122-4344-8566-778899001122";
    expect(AdminBody.safeParse({ action: "delete_story", id }).success).toBe(false);
    expect(AdminBody.safeParse({ action: "delete_story", adminKey: "test" }).success).toBe(false);
    expect(AdminBody.safeParse({ action: "delete_story", id, adminKey: "test" }).success).toBe(true);
  });
  it("rejects blank clinical options after sanitization", () => {
    const body = { action: "create_case", adminKey: "test", title: "Valid title", scenario: "A fictional scenario", options: ["<>", "B", "C", "D"], correctIndex: 0, explanation: "A valid explanation", revealAt: "2026-12-08T18:00:00.000Z" };
    expect(AdminBody.safeParse(body).success).toBe(false);
  });
  it("preserves Arabic and French case text", () => {
    const parsed = AdminBody.parse({ action: "create_case", adminKey: "test", title: "حالة سريرية", scenario: "سيناريو تعليمي باللغة العربية", options: ["مراقبة", "Conseil", "تقييم", "Repos"], correctIndex: 0, explanation: "شرح تعليمي باللغة العربية", revealAt: "2026-12-08T18:00:00.000Z" });
    expect(parsed.action === "create_case" && parsed.options).toEqual(["مراقبة", "Conseil", "تقييم", "Repos"]);
  });
});
