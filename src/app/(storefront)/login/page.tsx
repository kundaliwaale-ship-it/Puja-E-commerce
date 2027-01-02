"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { GoogleSignInButton } from "@/components/auth/google-signin-button";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  Container,
  Input,
} from "@/components/ui";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/account";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) {
        setError(signInError.message);
        return;
      }
      const safeNext = nextPath.startsWith("/") ? nextPath : "/account";
      router.push(safeNext);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="overflow-hidden border-white/80 bg-white/75 shadow-[0_20px_50px_-24px_rgba(23,25,30,0.16)] ring-1 ring-border/70 backdrop-blur-md">
      <div className="h-1 w-full bg-gradient-to-r from-crimson via-saffron to-crimson" />
      <CardHeader className="space-y-1">
        <h1 className="font-display text-3xl font-medium text-foreground">
          Sign In
        </h1>
        <p className="text-sm text-secondary">
          Access your saved addresses, cart, and order history.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <GoogleSignInButton
          nextPath={nextPath}
          onError={(msg) => setError(msg)}
        />

        <div className="relative flex items-center py-1">
          <div className="h-px flex-1 bg-border" />
          <span className="px-3 text-[11px] uppercase tracking-wider text-muted">
            or with email
          </span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="email"
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <Input
            id="password"
            label="Password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
          {error ? (
            <p className="rounded-lg bg-danger-soft px-3 py-2 text-xs text-danger">
              {error}
            </p>
          ) : null}
          <Button
            type="submit"
            className="w-full"
            size="lg"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-secondary">
          New customer?{" "}
          <Link
            href="/signup"
            className="font-semibold text-crimson hover:underline"
          >
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="relative overflow-hidden bg-surface/55 py-12 sm:py-16">
      <div
        className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-crimson/[0.08] blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-1/4 bottom-0 h-72 w-72 rounded-full bg-saffron/[0.1] blur-3xl"
        aria-hidden="true"
      />
      <Container className="relative max-w-md">
        <Suspense
          fallback={
            <div className="h-72 animate-pulse rounded-2xl border border-white/80 bg-white/60" />
          }
        >
          <LoginForm />
        </Suspense>
      </Container>
    </div>
  );
}
