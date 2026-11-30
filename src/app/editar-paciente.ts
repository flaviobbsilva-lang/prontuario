"use server";
// Edita os dados cadastrais do paciente. Campos sensíveis são criptografados
// aqui (src/lib/crypto.ts) antes de chegar ao banco. Retorna { erro } em vez
// de lançar, porque em produção o Next.js esconde mensagens de erros lançados.
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { encryptRandom, encryptDeterministic } from "@/lib/crypto";
import { cpfValido, emailValido, dataNascimentoValida, limparCPF } from "@/lib/validation";

export async function editarPaciente(id: string, input: {
  nome: string; dataNascimento: string; cpf?: string; telefone?: string; email?: string; endereco?: string;
}): Promise<{ erro: string | null }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { erro: "Não autenticado." };

  const nome = input.nome?.trim();
  if (!nome) return { erro: "Nome é obrigatório." };
  if (!dataNascimentoValida(input.dataNascimento)) return { erro: "Data de nascimento inválida." };
  if (input.cpf?.trim() && !cpfValido(input.cpf)) return { erro: "CPF inválido. Confira os números digitados." };
  if (input.email?.trim() && !emailValido(input.email)) return { erro: "E-mail inválido." };
  if ((input.endereco ?? "").length > 500) return { erro: "O endereço deve ter até 500 caracteres." };

  const cpfLimpo = input.cpf?.trim() ? limparCPF(input.cpf) : "";
  const { data, error } = await supabase.from("pacientes").update({
    nome: encryptRandom(nome),
    data_nascimento: input.dataNascimento,
    cpf: cpfLimpo ? encryptDeterministic(cpfLimpo) : null,
    telefone: input.telefone?.trim() ? encryptRandom(input.telefone.trim()) : null,
    email: input.email?.trim() ? encryptRandom(input.email.trim()) : null,
    endereco: input.endereco?.trim() ? encryptRandom(input.endereco.trim()) : null,
  }).eq("id", id).eq("ativo", true).select("id").single();

  if (error || !data) {
    if (error?.code === "23505") return { erro: "Este CPF já está cadastrado em outro paciente (ativo ou arquivado)." };
    return { erro: "Não foi possível salvar as alterações. Tente novamente." };
  }
  revalidatePath("/pacientes");
  revalidatePath(`/pacientes/${id}`);
  revalidatePath("/agenda");
  return { erro: null };
}
