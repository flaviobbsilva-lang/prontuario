"use server";
// Exclui uma evolução (nota) do prontuário. O RLS só permite à equipe clínica
// (médico/admin). A exclusão fica registrada na auditoria (quem, quando, qual
// registro); o conteúdo apagado não é guardado.
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function excluirEvolucao(pacienteId: string, notaId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { erro: "Não autenticado." };
  const { data, error } = await supabase.from("notas_soap")
    .delete().eq("id", notaId).eq("paciente_id", pacienteId).select("id").single();
  if (error || !data) return { erro: "Não foi possível excluir a evolução." };
  revalidatePath(`/pacientes/${pacienteId}`);
  return { erro: null };
}
