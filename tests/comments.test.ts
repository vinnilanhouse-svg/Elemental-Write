import { expect, it } from "vitest";
import { parseBackup, backup } from "../src/io/backup";
import { makeManuscript, type Project } from "../src/model";
const project = { id: "p", title: "Teste", description: "" } as Project;
it("preserva comentários no backup e mantém backups antigos compatíveis", () => {
  const doc = makeManuscript("p", "Roteiro");
  expect(
    parseBackup(JSON.stringify(backup(project, [doc]))).documents[0].comments,
  ).toBeUndefined();
  doc.comments = [
    {
      id: "c",
      quote: "Cena original",
      text: "Revisar",
      createdAt: Date.now(),
      resolved: false,
    },
  ];
  expect(
    parseBackup(JSON.stringify(backup(project, [doc]))).documents[0].comments,
  ).toEqual(doc.comments);
});
it("rejeita comentários inválidos antes de restaurar", () => {
  const doc = makeManuscript("p", "Roteiro");
  const raw = backup(project, [doc]);
  Object.assign(doc, {
    comments: [
      { id: "c", quote: "Cena", text: 42, createdAt: 0, resolved: false },
    ],
  });
  expect(() => parseBackup(JSON.stringify(raw))).toThrow(
    "documentos inválidos",
  );
});
