import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useStore } from "../lib/store";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import { USERS } from "../lib/data";
import { Alert, Button, CodeInput, Icon, Logo, TextInput } from "../components/ui";
import { Toast } from "../components/ui/Toast";

const HOME = { cs: "/cs", org: "/org", co: "/co" } as const;

const DEMO_ACCOUNTS = [USERS.cs, USERS.org, USERS.co];

export function LoginPage() {
  const { role, login, notify } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  useDocumentTitle("Sign in");

  if (role) return <Navigate to={HOME[role]} replace />;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      next.email = "Enter the email you registered with, like name@organisation.com";
    }
    if (!password) next.password = "Enter your password";
    if (!/^\d{6}$/.test(code)) {
      next.code = "Enter the 6 digits from your authenticator app";
    }
    setErrors(next);
    if (Object.keys(next).length) return;
    const nextRole = login(email);
    navigate(HOME[nextRole], { replace: true });
  };

  return (
    <div className="grid min-h-screen place-items-center bg-white px-6 py-16">
      <form onSubmit={submit} className="w-full max-w-[360px]" noValidate>
        <Logo />
        <h1 className="mt-6 text-[34px] font-semibold leading-tight">Sign in</h1>

        <Alert variant="info" className="mt-5">
          <div className="w-full">
            <span className="font-semibold">Demo accounts</span>
            <div className="mt-2 flex flex-col">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => {
                    setEmail(account.email);
                    setPassword("demo1234");
                    setCode(String(Math.floor(100000 + Math.random() * 900000)));
                    setErrors({});
                  }}
                  className="flex cursor-pointer flex-col items-start gap-0.5 border-t border-info/20 py-2 text-left first:border-t-0 hover:underline"
                >
                  <span className="font-medium">{account.roleName}</span>
                  <span className="font-mono text-[11px]">{account.email}</span>
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] opacity-80">
              Click an account to fill the email. Any password and any 6-digit code will sign
              you in.
            </p>
          </div>
        </Alert>

        <div className="mt-7 flex flex-col gap-5">
          <TextInput
            label={<span className="inline-flex items-center gap-1.5"><Icon icon="lucide:mail" className="h-3.5 w-3.5" /> Email address</span>}
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@organisation.com"
            error={errors.email}
          />

          <TextInput
            label={<span className="inline-flex items-center gap-1.5"><Icon icon="lucide:lock" className="h-3.5 w-3.5" /> Password</span>}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            error={errors.password}
            right={
              <button
                type="button"
                onClick={() => notify("A reset link would be emailed to you.")}
                className="p-0 text-[12px] font-normal leading-none underline"
              >
                Forgot password?
              </button>
            }
          />

          <CodeInput
            label={<span className="inline-flex items-center gap-1.5"><Icon icon="lucide:key-round" className="h-3.5 w-3.5" /> 6-digit security code</span>}
            value={code}
            onChange={setCode}
            error={errors.code}
          />

          <Button type="submit" variant="primary" className="h-12 w-full">
            <Icon icon="lucide:log-in" className="h-4 w-4" />
            Sign in
          </Button>

          <p className="flex items-center gap-2 text-[11px] leading-4 text-muted">
            <Icon icon="lucide:shield-check" className="h-4 w-4 shrink-0" />
            Encrypted connection (TLS 1.2+). Every sign-in is written to the audit log.
          </p>
        </div>
      </form>
      <Toast />
    </div>
  );
}
