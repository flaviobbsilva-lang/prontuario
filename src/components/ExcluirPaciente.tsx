"use server";
// "Excluir" = arquivar (ativo=false): o paciente some das listas e da agenda,
// mas o prontuário é preservado (guarda obrigatória de prontuário médico,
// 20 anos, Lei 13.787/2018). A alteração fica na auditoria (trigger audit_row).
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function excluirPaciente(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { erro: "Não autenticado." };
  const { data, error } = await supabase.from("pacientes")
    .update({ ativo: false }).eq("id", id).eq("ativo", true).select("id").single();
  if (error || !data) return { erro: "Não foi possível excluir o paciente." };
  revalidatePath("/pacientes");
  revalidatePath("/agenda");
  return { erro: null };
}
