import { useMemo, useState } from "react";
import { FileText, Plus } from "lucide-react";
import type { Manuscript, Project } from "../model";
import { layout } from "../editor/layout";
import { Modal, Field } from "../ui";

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");

export function ScriptPicker({
  project,
  documents,
  close,
  select,
  create,
}: {
  project: Project;
  documents: Manuscript[];
  close: () => void;
  select: (document: Manuscript) => void;
  create: () => void;
}) {
  const [query, setQuery] = useState("");
  const scripts = useMemo(
    () =>
      documents
        .filter((d) => d.kind === "script")
        .map((document) => ({
          document,
          pages: layout(document.doc.content, document.paper).pages,
        })),
    [documents],
  );
  const matches = scripts.filter(({ document }) =>
    normalize(document.title).includes(normalize(query.trim())),
  );
  return (
    <Modal title={`Roteiros de ${project.title}`} close={close}>
      {scripts.length > 0 && (
        <>
          <Field label="Buscar roteiro">
            <input
              type="search"
              placeholder="Digite o título do roteiro"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </Field>
          <p className="script-picker-count" role="status">
            {matches.length} de {scripts.length}{" "}
            {scripts.length === 1 ? "roteiro" : "roteiros"}
          </p>
        </>
      )}
      <div className="project-script-list">
        {matches.map(({ document, pages }) => (
          <button
            className="secondary script-picker-item"
            key={document.id}
            onClick={() => select(document)}
          >
            <FileText size={20} aria-hidden="true" />
            <span className="script-picker-details">
              <strong>{document.title}</strong>
              <span>
                {pages} {pages === 1 ? "página" : "páginas"} · Última edição:{" "}
                <time dateTime={new Date(document.updatedAt).toISOString()}>
                  {new Date(document.updatedAt).toLocaleString("pt-BR", {
                    dateStyle: "short",
                    timeStyle: "short",
                  })}
                </time>
              </span>
            </span>
          </button>
        ))}
        {scripts.length === 0 ? (
          <p>Este projeto ainda não tem roteiros.</p>
        ) : matches.length === 0 ? (
          <p>Nenhum roteiro encontrado. Tente outro título.</p>
        ) : null}
      </div>
      <div className="modal-actions">
        <button className="primary" onClick={create}>
          <Plus size={17} />
          Novo roteiro
        </button>
      </div>
    </Modal>
  );
}
