import type { Metadata } from "next";
import { LoginScreen } from "@/components/panels/conta/LoginScreen";

export const metadata: Metadata = { title: "Entrar" };

export default function Page() {
  return <LoginScreen />;
}
