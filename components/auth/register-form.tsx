"use client";

import { useState } from "react";
import { signup } from "@/app/actions/auth";
import { Input } from "@/components/base/input/input";
import { Button } from "@/components/base/buttons/button";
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
      {pending ? "Criando conta..." : "Criar conta"}
    </Button>
  );
}

export function RegisterForm() {
  const [error, setError] = useState("");

  async function handleSubmit(formData: FormData) {
    const res = await signup(formData);
    if (res?.error) {
      setError(res.error);
    }
  }

  return (
    <form action={handleSubmit} className="flex flex-col gap-5 w-full max-w-sm mx-auto">
      <div className="text-center mb-6">
        <h1 className="text-3xl font-semibold text-primary mb-2">Crie sua conta</h1>
        <p className="text-md text-tertiary">Comece seu teste gratuito de 30 dias hoje.</p>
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
          placeholder="Crie uma senha forte"
          isRequired
          isInvalid={!!error}
          hint={error ? error : "Deve conter no mínimo 6 caracteres."}
        />
      </div>

      <SubmitButton />

      <p className="text-sm text-center text-secondary mt-4">
        Já possui uma conta?{" "}
        <Link href="/login" className="font-semibold text-brand hover:text-brand_hover">
          Faça login
        </Link>
      </p>
    </form>
  );
}
