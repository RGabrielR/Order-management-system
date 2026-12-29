"use client";

import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { login, me } from "@/src/features/auth/service/auth-service";
import { useAuth } from "@/src/features/auth/context/use-auth";
import { toast } from "sonner";
import { sessionStore } from "@/src/shared/session/session-store";

const loginSchema = z.object({
  username: z.string().min(3, "Mínimo 3 caracteres"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
});

type LoginSchema = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const nextPath = "/";
  const { setSession } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const authMutation = useMutation({
    mutationFn: async (values: LoginSchema) => {
      const loginData = await login(values);
      sessionStore.setToken(loginData.accessToken);
      try {
        const user = await me();
        return { loginData, user };
      } catch (error) {
        sessionStore.clear();
        throw error;
      }
    },
    onSuccess: ({ loginData, user }) => {
      setSession(loginData.accessToken, user);
      toast.success("Sesión iniciada");
      router.replace(nextPath);
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);
    try {
      await authMutation.mutateAsync(values);
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <form className="card form login" onSubmit={onSubmit}>
      <h1>Iniciar sesión</h1>
      <p>Ingresá para administrar catálogo, stock y órdenes.</p>

      <label>
        Usuario
        <input placeholder="admin" {...form.register("username")} />
        <span className="field-error">{form.formState.errors.username?.message}</span>
      </label>

      <label>
        Contraseña
        <input type="password" placeholder="******" {...form.register("password")} />
        <span className="field-error">{form.formState.errors.password?.message}</span>
      </label>

      <button type="submit" className="btn" disabled={submitting || authMutation.isPending}>
        {submitting || authMutation.isPending ? "Ingresando..." : "Entrar"}
      </button>
    </form>
  );
}

