import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { COUNTRIES, authPassword, countryOf, phoneLogin, validEmail, validPhone } from "@/lib/account";
import { update } from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [
    { title: "Entrar ou criar conta — NanoLingo" },
    { name: "description", content: "Cria a tua conta NanoLingo com celular ou e-mail e guarda o teu progresso na nuvem." },
    { property: "og:title", content: "Entrar ou criar conta — NanoLingo" },
    { property: "og:description", content: "Conta NanoLingo com celular ou e-mail; o progresso fica guardado." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: AuthPage,
});

type Mode = "signup" | "login";
type Method = "phone" | "email";

function AuthPage() {
  const nav = useNavigate();
  const [mode, setMode] = useState<Mode>("signup");
  const [method, setMethod] = useState<Method>("phone");
  const [country, setCountry] = useState("MZ");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const c = countryOf(country);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (mode === "signup" && !name.trim()) return setError("Escreve o teu nome.");
    if (method === "phone" && !validPhone(contact, c.dial)) return setError("Confirma o número de celular.");
    if (method === "email" && !validEmail(contact)) return setError("Confirma o e-mail.");
    if (!password) return setError("Escreve uma palavra-passe.");
    if (mode === "signup" && password !== confirmPw) return setError("As palavras-passe não são iguais.");
    if (!navigator.onLine) return setError("Precisas de internet ou dados móveis para entrar pela primeira vez.");
    const login = method === "phone" ? phoneLogin(contact, c.dial) : contact.trim().toLowerCase();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error: err } = await supabase.auth.signUp({ email: login, password: authPassword(password), options: { emailRedirectTo: window.location.origin, data: { name: name.trim(), country, contact_method: method } } });
        if (err) return setError(/registered|exists/i.test(err.message) ? "Esta conta já existe. Toca em “Já tenho conta” para entrar." : "Não foi possível criar a conta. Tenta de novo.");
        if (!data.session) return setError("Conta criada. Toca em “Já tenho conta” para entrar.");
        update((p) => ({ ...p, locale: c.locale }));
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email: login, password: authPassword(password) });
        if (err) return setError(method === "phone" ? "Número ou palavra-passe incorretos. Confirma também o país." : "E-mail ou palavra-passe incorretos.");
      }
      await nav({ to: mode === "signup" ? "/boas-vindas" : "/", replace: true });
    } finally { setBusy(false); }
  }

  const tab = (on: boolean) => `flex-1 rounded-xl py-2.5 text-sm font-bold ${on ? "bg-card text-primary shadow-sm" : "text-muted-foreground"}`;
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center bg-background px-5 py-8">
      <h1 className="font-display text-4xl font-bold text-primary">NanoLingo</h1>
      <p className="mb-6 text-sm font-semibold text-muted-foreground">{mode === "signup" ? "Cria a tua conta e o teu progresso fica sempre guardado." : "Bem-vindo de volta! Entra para continuar."}</p>
      <form onSubmit={submit} className="space-y-4 rounded-3xl border-2 border-border bg-card p-5">
        <div className="space-y-1.5">
          <Label htmlFor="country">País</Label>
          <select id="country" value={country} onChange={(e) => setCountry(e.target.value)} className="h-11 w-full rounded-md border border-input bg-background px-3 text-base">
            {COUNTRIES.map((k) => <option key={k.code} value={k.code}>{k.flag} {k.name} (+{k.dial})</option>)}
          </select>
        </div>
        {mode === "signup" && (
          <div className="space-y-1.5"><Label htmlFor="name">O teu nome</Label><Input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="h-11" /></div>
        )}
        <div className="flex gap-1 rounded-2xl bg-muted p-1" role="group" aria-label="Entrar com">
          <button type="button" className={tab(method === "phone")} aria-pressed={method === "phone"} onClick={() => { setMethod("phone"); setContact(""); }}>📱 Celular</button>
          <button type="button" className={tab(method === "email")} aria-pressed={method === "email"} onClick={() => { setMethod("email"); setContact(""); }}>✉️ E-mail</button>
        </div>
        {method === "phone" ? (
          <div className="space-y-1.5"><Label htmlFor="contact">Número de celular</Label>
            <div className="flex items-center gap-2"><span className="shrink-0 rounded-md bg-muted px-3 py-2.5 text-sm font-bold">+{c.dial}</span>
              <Input id="contact" type="tel" inputMode="tel" autoComplete="tel-national" value={contact} onChange={(e) => setContact(e.target.value)} className="h-11" /></div></div>
        ) : (
          <div className="space-y-1.5"><Label htmlFor="contact">E-mail</Label><Input id="contact" type="email" autoComplete="email" value={contact} onChange={(e) => setContact(e.target.value)} className="h-11" /></div>
        )}
        <div className="space-y-1.5"><Label htmlFor="password">Palavra-passe</Label>
          <div className="relative"><Input id="password" type={showPw ? "text" : "password"} autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 pr-12" />
            <button type="button" onClick={() => setShowPw(!showPw)} aria-label={showPw ? "Ocultar palavra-passe" : "Mostrar palavra-passe"} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground">{showPw ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button></div></div>
        {mode === "signup" && (
          <div className="space-y-1.5"><Label htmlFor="confirm">Confirmar palavra-passe</Label><Input id="confirm" type={showPw ? "text" : "password"} autoComplete="new-password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} className="h-11" />
            {confirmPw && confirmPw !== password && <p className="text-xs font-semibold text-destructive">Ainda não são iguais.</p>}</div>
        )}
        {error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm font-semibold text-destructive">{error}</p>}
        <Button type="submit" disabled={busy} className="h-12 w-full text-base font-bold">{busy ? "Um momento…" : mode === "signup" ? "Criar conta" : "Entrar"}</Button>
      </form>
      <button type="button" onClick={() => { setMode(mode === "signup" ? "login" : "signup"); setError(""); }} className="mt-5 text-center text-sm font-bold text-primary">
        {mode === "signup" ? "Já tenho conta · Entrar" : "Ainda não tenho conta · Criar conta"}
      </button>
    </div>
  );
}
