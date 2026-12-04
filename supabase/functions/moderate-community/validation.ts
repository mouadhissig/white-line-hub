import { z } from "npm:zod@3.23.8";

const adminKey = z.string().min(1).max(1024);
const text = (min: number, max: number) => z.string().transform(s => s.replace(/[<>]/g, "").trim()).pipe(z.string().min(min).max(max));
export const AdminBody = z.discriminatedUnion("action", [
  z.object({ action: z.literal("list_pending"), adminKey }),
  z.object({ action: z.literal("list_stories"), adminKey }),
  z.object({ action: z.literal("delete_story"), adminKey, id: z.string().uuid() }),
  z.object({ action: z.literal("moderate"), adminKey, id: z.string().uuid(), decision: z.enum(["approved", "rejected"]) }),
  z.object({
    action: z.literal("create_case"), adminKey,
    title: text(3, 150), scenario: text(10, 2000), vitals: text(0, 300).optional(),
    options: z.array(text(1, 200)).length(4), correctIndex: z.number().int().min(0).max(3),
    explanation: text(10, 3000), revealAt: z.string().datetime(),
  }),
]);
export function validAdminKey(supplied: string, expected: string | undefined): boolean {
  if (!expected) return false;
  // Compare the entire value without early character mismatches.
  let difference = supplied.length ^ expected.length;
  for (let i = 0; i < Math.max(supplied.length, expected.length); i++) {
    difference |= (supplied.charCodeAt(i) || 0) ^ (expected.charCodeAt(i) || 0);
  }
  return difference === 0;
}
