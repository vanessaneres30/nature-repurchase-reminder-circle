import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/perfil")({
  beforeLoad: () => {
    throw redirect({ to: "/painel", search: { aba: "perfil" }, replace: true });
  },
});
