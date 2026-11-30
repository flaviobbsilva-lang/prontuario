"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { excluirEvolucao } from "@/app/excluir-evolucao";

export default function ExcluirEvolucao({ pacienteId, notaId }: { pacienteId: string; notaId: string }) {
  const router = useRouter();
  const [confirmando, setConfirmando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function excluir() {
    setErro(null);
    setExcluindo(true);
    const r = await excluirEvolucao(pacienteId, notaId);
    setExcluindo(false);
    if (r.erro) { setErro(r.erro); return; }
    router.refresh();
  }

  if (!confirmando) return (
    <button type="button" onClick={() => setConfirmando(true)}
      className="rounded-md px-2 py-1 text-xs text-red-700 hover:bg-red-50">
      Excluir
    </button>
  );

  return (
    <span className="flex items-center gap-2 text-xs">
      <span className="text-ink">Excluir esta evolução?</span>
      <button type="button" onClick={excluir} disabled={excluindo}
        className="rounded-md bg-red-700 px-2 py-1 font-medium text-white disabled:opacity-60">
        {excluindo ? "Excluindo..." : "Sim, excluir"}
      </button>
      <button type="button" onClick={() => { setConfirmando(false); setErro(null); }} disabled={excluindo}
        className="rounded-md px-2 py-1 text-muted">Cancelar</button>
      {erro && <span role="alert" className="text-red-700">{erro}</span>}
    </span>
  );
}
