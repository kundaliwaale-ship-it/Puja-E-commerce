"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setIsSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.session) {
        router.push("/account");
        router.refresh();
      } else {
        setNotice(
          "Account created. Please check your email to confirm your address before signing in."
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create account");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="relative overflow-hidden bg-surface/55 py-12 sm:py-16">
      <div
        className="pointer-events-none absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-saffron/[0.1] blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/4 bottom-0 h-72 w-72 rounded-full bg-crimson/[0.08] blur-3xl"
        aria-hidden="true"
      />
      <Container className="relative max-w-md">
        <Card className="overflow-hidden border-white/80 bg-white/75 shadow-[0_20px_50px_-24px_rgba(23,25,30,0.16)] ring-1 ring-border/70 backdrop-blur-md">
          <div className="h-1 w-full bg-gradient-to-r from-crimson via-saffron to-crimson" />
          <CardHeader className="space-y-1">
            <h1 className="font-display text-3xl font-semibold text-foreground">
              Create Account
            </h1>
            <p className="text-sm text-secondary">
              Save delivery addresses and track your puja orders.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <GoogleSignInButton
              nextPath="/account"
              label="Sign up with Google"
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
                id="fullName"
                label="Full Name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
              />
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
                minLength={6}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
              />
              {error ? (
                <p className="rounded-lg bg-danger-soft px-3 py-2 text-xs text-danger">
                  {error}
                </p>
              ) : null}
              {notice ? (
                <p className="rounded-lg bg-success-soft px-3 py-2 text-xs text-success">
                  {notice}
                </p>
              ) : null}
              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Creating account..." : "Create Account"}
              </Button>
            </form>

            <p className="mt-5 text-center text-xs text-secondary">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-saffron hover:underline">
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
}
