"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { excluirPaciente } from "@/app/excluir-paciente";

export default function ExcluirPaciente({ id, nome }: { id: string; nome: string }) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  async function confirmar() {
    setErro(null);
    setExcluindo(true);
    const r = await excluirPaciente(id);
    setExcluindo(false);
    if (r.erro) { setErro(r.erro); return; }
    setAberto(false);
    router.push("/pacientes");
    router.refresh();
  }

  return (
    <>
      <button onClick={() => setAberto(true)}
        className="rounded-lg border border-red-300 px-4 py-2 text-sm text-red-700 hover:bg-red-50">
        Excluir paciente
      </button>
      {aberto && (
        <div className="fixed inset-0 z-10 grid place-items-center bg-ink/30 p-4" onClick={() => setAberto(false)}>
          <div className="w-full max-w-md rounded-xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <p className="font-[family-name:var(--font-display)] text-xl text-red-700">Excluir paciente</p>
            <p className="mt-3 text-sm text-ink">
              Excluir <strong>{nome}</strong>? O paciente deixa de aparecer na lista e na agenda.
            </p>
            <p className="mt-2 text-sm text-muted">
              Por obrigação legal, o prontuário é mantido guardado no sistema (arquivado) e a exclusão fica registrada.
            </p>
            {erro && <p role="alert" className="mt-3 text-sm text-red-700">{erro}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setAberto(false)} className="rounded-lg px-3 py-2 text-sm text-muted">Cancelar</button>
              <button onClick={confirmar} disabled={excluindo}
                className="rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
                {excluindo ? "Excluindo..." : "Excluir"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
