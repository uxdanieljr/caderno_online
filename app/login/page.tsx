import { LoginForm } from "@/components/auth/login-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login | Caderno Online",
  description: "Faça login no seu Caderno Online",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen bg-primary">
      {/* Esquerda: Formulário de Login */}
      <div className="flex flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:flex-none lg:w-1/2 lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          <LoginForm />
        </div>
      </div>

      {/* Direita: Imagem Decorativa */}
      <div className="relative hidden w-0 flex-1 lg:block bg-secondary">
        <div className="absolute inset-0 flex flex-col justify-center items-center text-center p-12">
           <h2 className="text-4xl font-bold text-primary mb-4">
             Seu conhecimento, <br/>organizado em um só lugar.
           </h2>
           <p className="text-xl text-tertiary">
             Acesse suas anotações, métodos de estudo e checklists de qualquer lugar.
           </p>
        </div>
      </div>
    </div>
  );
}
