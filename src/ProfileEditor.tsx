import { useState } from "react";
import type { Profile } from "./model";
import { Modal, Field } from "./ui";
import { cloudMode } from "./data/repository";
import { supabase, checked } from "./cloud/client";

export function ProfileEditor({
  profile,
  update,
  close,
}: {
  profile: Profile;
  update: (name: string, email: string) => Promise<void>;
  close: () => void;
}) {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email || "");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  return (
    <Modal
      title="Editar perfil"
      close={() => {
        if (!busy) close();
      }}
    >
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          setError("");
          setMessage("");
          if (cloudMode && password && password !== confirmation) {
            setError("As senhas não coincidem.");
            return;
          }
          setBusy(true);
          try {
            await update(name.trim(), email.trim());
            setMessage(
              cloudMode && email.trim() !== profile.email
                ? "Nome salvo. Confira seu e-mail para confirmar a alteração de endereço."
                : "Perfil salvo.",
            );
            if (cloudMode && password) {
              if (!supabase)
                throw Error("Conta indisponível. Entre novamente.");
              checked(await supabase.auth.updateUser({ password }));
              setPassword("");
              setConfirmation("");
              setMessage((previous) => previous + " Senha atualizada.");
            }
          } catch (e) {
            setError(
              e instanceof Error
                ? e.message
                : "Não foi possível salvar o perfil.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <Field label="Nome">
          <input
            required
            maxLength={120}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={busy}
          />
        </Field>
        <Field label="E-mail">
          <input
            type="email"
            required={cloudMode}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={busy}
          />
        </Field>
        {cloudMode ? (
          <>
            <p>
              Deixe a senha em branco para manter a atual. A mudança de e-mail
              pode exigir confirmação.
            </p>
            <Field label="Nova senha">
              <input
                type="password"
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={busy}
              />
            </Field>
            <Field label="Confirmar nova senha">
              <input
                type="password"
                required={!!password}
                autoComplete="new-password"
                value={confirmation}
                onChange={(e) => setConfirmation(e.target.value)}
                disabled={busy}
              />
            </Field>
          </>
        ) : (
          <p>
            Seu perfil local não utiliza senha. Nome e e-mail ficam neste
            navegador.
          </p>
        )}
        {message && <p role="status">{message}</p>}
        {error && <p role="alert">{error}</p>}
        <div className="modal-actions">
          <button
            type="submit"
            className="primary"
            disabled={busy || !name.trim()}
          >
            {busy ? "Salvando…" : "Salvar perfil"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
