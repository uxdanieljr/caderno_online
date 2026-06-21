"use client";

import { useState } from "react";
import { login } from "@/app/actions/auth";
import { Input } from "@/components/base/input/input";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import Link from "next/link";
import { useFormStatus } from "react-dom";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      className="w-full mt-2"
      isDisabled={pending}
    >
      {pending ? "Entrando..." : "Entrar"}
    </Button>
  );
}

export function LoginForm() {
  const [error, setError] = useState("");

  async function handleSubmit(formData: FormData) {
    const res = await login(formData);
    if (res?.error) {
      setError(res.error);
    }
  }

  return (
    <form action={handleSubmit} className="flex flex-col gap-5 w-full max-w-sm mx-auto">
      <div className="text-center mb-6">
        <h1 className="text-3xl font-semibold text-primary mb-2">Bem-vindo de volta!</h1>
        <p className="text-md text-tertiary">Por favor, insira seus dados para continuar.</p>
      </div>

      <div className="space-y-4">
        <Input
          name="email"
          type="email"
          label="Email"
          placeholder="seu@email.com"
          isRequired
          isInvalid={!!error}
        />
        
        <Input
          name="password"
          type="password"
          label="Senha"
          placeholder="••••••••"
          isRequired
          isInvalid={!!error}
          hint={error || undefined}
        />
      </div>

      <div className="flex items-center justify-between">
        <Checkbox name="remember" value="true">
          Lembrar por 30 dias
        </Checkbox>
        <Link href="/recuperar" className="text-sm font-semibold text-brand hover:text-brand_hover">
          Esqueceu a senha?
        </Link>
      </div>

      <SubmitButton />

      <p className="text-sm text-center text-secondary mt-4">
        Não tem uma conta?{" "}
        <Link href="/cadastro" className="font-semibold text-brand hover:text-brand_hover">
          Cadastre-se
        </Link>
      </p>
    </form>
  );
}
