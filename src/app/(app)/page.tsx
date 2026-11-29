import { redirect } from "next/navigation";

// A antiga página "Painel" foi removida: a raiz leva direto para Pacientes.
export default function Home() {
  redirect("/pacientes");
}
