import { useState } from "react";
import { Drawer, Field } from "./ui";
import type { ScriptComment } from "./comments";

export function CommentsPanel({
  comments,
  quote,
  close,
  update,
}: {
  comments: ScriptComment[];
  quote: string;
  close: () => void;
  update: (comments: ScriptComment[]) => void;
}) {
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("pending");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const shown = comments.filter((c) => filter === "all" || !c.resolved);
  return (
    <Drawer title="Comentários do roteiro" close={close}>
      <div className="comments-panel-body">
        <p>
          Selecione um trecho no roteiro e abra Comentários para anotar. A
          citação original é preservada mesmo que o texto mude.
        </p>
        {quote && !added ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!text.trim()) return;
              update([
                ...comments,
                {
                  id: crypto.randomUUID(),
                  quote,
                  text: text.trim(),
                  createdAt: Date.now(),
                  resolved: false,
                },
              ]);
              setText("");
              setAdded(true);
              setFilter("pending");
            }}
          >
            <blockquote className="comment-quote">{quote}</blockquote>
            <Field label="Novo comentário">
              <textarea
                autoFocus
                required
                maxLength={2000}
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </Field>
            <button className="primary" disabled={!text.trim()}>
              Adicionar comentário
            </button>
          </form>
        ) : (
          <p role="status">
            {added
              ? "Comentário adicionado ao roteiro."
              : "Nenhum trecho selecionado."}
          </p>
        )}
        <Field label="Mostrar comentários">
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="pending">Pendentes</option>
            <option value="all">Todos</option>
          </select>
        </Field>
        <div className="comment-list">
          {shown.length === 0 && (
            <p>
              Nenhum comentário{" "}
              {filter === "pending" ? "pendente" : "neste roteiro"}.
            </p>
          )}
          {shown.map((c) => (
            <article className="comment-card" key={c.id}>
              <strong>{c.resolved ? "Concluído" : "Pendente"}</strong>
              <blockquote className="comment-quote">{c.quote}</blockquote>
              <p className="comment-text">{c.text}</p>
              <small>{new Date(c.createdAt).toLocaleString("pt-BR")}</small>
              <div className="comment-actions">
                <button
                  className="secondary"
                  onClick={() =>
                    update(
                      comments.map((item) =>
                        item.id === c.id
                          ? { ...item, resolved: !item.resolved }
                          : item,
                      ),
                    )
                  }
                >
                  {c.resolved ? "Reabrir" : "Concluir"}
                </button>
                {deleteId === c.id ? (
                  <>
                    <button
                      className="secondary"
                      onClick={() => {
                        update(comments.filter((item) => item.id !== c.id));
                        setDeleteId(null);
                      }}
                    >
                      Confirmar exclusão
                    </button>
                    <button
                      className="secondary"
                      onClick={() => setDeleteId(null)}
                    >
                      Cancelar
                    </button>
                  </>
                ) : (
                  <button
                    className="secondary"
                    onClick={() => setDeleteId(c.id)}
                  >
                    Excluir comentário
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </Drawer>
  );
}
