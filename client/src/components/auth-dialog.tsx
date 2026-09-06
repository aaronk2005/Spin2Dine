import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, Check, Eye, EyeOff, LogOut } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { SpoonMark } from "./spoon-mark";
import { useAuth } from "@/contexts/auth-context";
import { supabase } from "@/lib/supabase";

export function AuthDialog() {
  const { session, loading, mode, error: sessionError, openAuth, closeAuth, clearError } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const version = useRef(0);
  const opener = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);
  useEffect(() => {
    version.current++; setPassword(""); setVisible(false); setError(""); setMessage(""); setBusy(false);
    if (mode && !wasOpen.current) opener.current = document.activeElement as HTMLElement;
    wasOpen.current = !!mode;
  }, [mode]);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!supabase || busy) return;
    const current = version.current;
    setBusy(true); setError(""); setMessage(""); clearError();
    try {
      if (mode === "signup") {
        const {data,error} = await supabase.auth.signUp({ email:email.trim(), password, options:{ data:{display_name:name.trim()}, emailRedirectTo:`${window.location.origin}/auth/callback` }});
        if (error) throw error;
        if (current !== version.current) return;
        if (data.session) closeAuth();
        else {setMessage("Check your email to confirm your account, then sign in."); setPassword("");}
      } else if (mode === "forgot") {
        const {error} = await supabase.auth.resetPasswordForEmail(email.trim(), {redirectTo:`${window.location.origin}/auth/reset`});
        if (error) throw error;
        if (current === version.current) setMessage("If an account exists for this email, you'll receive a password-reset link.");
      } else if (mode === "reset") {
        if (!session) throw new Error("This reset link is no longer valid. Request a new one.");
        const {error} = await supabase.auth.updateUser({password});
        if (error) throw error;
        if (current === version.current) {setMessage("Your password has been updated."); setPassword("");}
      } else {
        const {error} = await supabase.auth.signInWithPassword({ email:email.trim(), password });
        if (error) throw error;
        if (current === version.current) closeAuth();
      }
    } catch (error) {
      if (current === version.current) setError(error instanceof Error ? error.message : "We couldn't complete that request. Please try again.");
    } finally { if (current === version.current) setBusy(false); }
  }
  async function signOut() {
    if (!supabase) return;
    const current = version.current;
    setBusy(true); setError("");
    try {
      const {error} = await supabase.auth.signOut({scope:"local"});
      if (error) throw error;
      if (current === version.current) closeAuth();
    } catch {
      if (current === version.current) setError("Couldn't sign out. Check your connection and try again.");
    } finally { if (current === version.current) setBusy(false); }
  }
  const title = mode === "signup" ? "Create your account" : mode === "forgot" ? "Reset your password" : mode === "reset" ? "Choose a new password" : mode === "account" ? "Your account" : "Welcome back";
  return <Dialog open={!!mode} onOpenChange={open => {if(!open) closeAuth();}}>
    <DialogContent className="auth-dialog" onCloseAutoFocus={event => {event.preventDefault(); opener.current?.focus();}}>
      <span className="brand-icon auth-brand"><SpoonMark size={31}/></span>
      <DialogTitle>{title}</DialogTitle>
      <DialogDescription>{mode === "account" ? "Your saved places stay with your account." : mode === "forgot" ? "We'll email you a link to set a new password." : mode === "reset" ? "Use at least 8 characters." : "Save your favorite restaurants across devices."}</DialogDescription>
      {(error || sessionError) && <p className="auth-error" role="alert">{error || sessionError}</p>}
      {message && <p className="auth-message" role="status"><Check size={18}/>{message}</p>}
      {!supabase && <p className="auth-error" role="status">Account login isn’t available yet. You can continue browsing as a guest.</p>}
      {mode === "account" && session ? <div className="account-details"><div className="account-avatar">{(session.user.user_metadata?.display_name || session.user.email || "U").charAt(0).toUpperCase()}</div><strong>{session.user.user_metadata?.display_name || "Your account"}</strong><p>{session.user.email}</p><button className="secondary-button" onClick={signOut} disabled={busy}><LogOut size={17}/>{busy ? "Signing out…" : "Sign out"}</button></div> : <form className="auth-form" onSubmit={submit}>
        {mode === "signup" && <label>Name<input autoComplete="name" maxLength={80} value={name} onChange={event=>setName(event.target.value)} placeholder="Your name" required disabled={busy}/></label>}
        {mode !== "reset" && <label>Email<input type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} maxLength={254} value={email} onChange={event=>setEmail(event.target.value)} placeholder="you@example.com" required disabled={busy}/></label>}
        {mode !== "forgot" && <label>{mode === "reset" ? "New password" : "Password"}<span className="password-field"><input type={visible ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "login" ? 1 : 8} value={password} onChange={event=>setPassword(event.target.value)} required disabled={busy}/><button type="button" aria-label={visible ? "Hide password" : "Show password"} onClick={()=>setVisible(!visible)}>{visible ? <EyeOff size={18}/> : <Eye size={18}/>}</button></span></label>}
        {mode === "login" && <button type="button" className="auth-forgot" onClick={()=>openAuth("forgot")} disabled={busy}>Forgot password?</button>}
        <button className="primary-button" disabled={busy || loading || !supabase || (mode === "reset" && !session)}>{busy ? "Please wait…" : mode === "signup" ? "Create account" : mode === "forgot" ? "Send reset link" : mode === "reset" ? "Update password" : "Sign in"}</button>
        {mode === "reset" && !loading && !session && <button type="button" className="text-button" onClick={()=>openAuth("forgot")}>Request a new reset link</button>}
      </form>}
      {mode === "login" && <p className="auth-switch">New here? <button onClick={()=>openAuth("signup")}>Create an account</button></p>}
      {mode === "signup" && <p className="auth-switch">Already have an account? <button onClick={()=>openAuth("login")}>Sign in</button></p>}
      {mode === "forgot" && <button className="text-button" onClick={()=>openAuth("login")}><ArrowLeft size={16}/>Back to sign in</button>}
      {(mode === "reset" && message) && <button className="secondary-button" onClick={closeAuth}>Continue to restaurants</button>}
    </DialogContent>
  </Dialog>;
}
