export type ScriptComment = {
  id: string;
  quote: string;
  text: string;
  createdAt: number;
  resolved: boolean;
};
export function validateComments(value: unknown): value is ScriptComment[] {
  return (
    Array.isArray(value) &&
    value.every(
      (c) =>
        c &&
        typeof c.id === "string" &&
        typeof c.quote === "string" &&
        c.quote.length > 0 &&
        c.quote.length <= 10000 &&
        typeof c.text === "string" &&
        c.text.trim().length > 0 &&
        c.text.length <= 2000 &&
        Number.isFinite(c.createdAt) &&
        typeof c.resolved === "boolean",
    ) &&
    new Set(value.map((c) => c.id)).size === value.length
  );
}
