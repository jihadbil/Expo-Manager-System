import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useAuthLogin, setBaseUrl } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const loginMutation = useAuthLogin();
  const [apiUrl, setApiUrl] = useState(() => localStorage.getItem("api_base_url") || "https://localhost:7144");
  const [showApiConfig, setShowApiConfig] = useState(false);

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const handleSaveApiUrl = () => {
    const url = apiUrl.replace(/\/+$/, "");
    localStorage.setItem("api_base_url", url);
    setBaseUrl(url);
    toast.success("API URL updated");
  };

  const onSubmit = (data: LoginForm) => {
    loginMutation.mutate(
      { data },
      {
        onSuccess: (res) => {
          if (res.accessToken && res.refreshToken) {
            login(res.accessToken, res.refreshToken);
            setLocation("/");
          } else {
            toast.error("Login failed: Invalid token received from server.");
          }
        },
        onError: (err: any) => {
          const msg = err?.data?.message || err?.data?.title || err?.message || "An error occurred";
          toast.error(`Login failed: ${msg}`);
        },
      }
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md space-y-3">
        <Card className="shadow-xl border-border/50">
          <CardHeader className="space-y-1 pb-6 text-center">
            <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center mx-auto mb-2">
              <span className="text-primary-foreground font-bold text-xl">E</span>
            </div>
            <CardTitle className="text-3xl font-bold tracking-tight">ExpoManager</CardTitle>
            <CardDescription>Enter your credentials to access the command center</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@example.com"
                  autoComplete="email"
                  {...form.register("email")}
                />
                {form.formState.errors.email && (
                  <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  {...form.register("password")}
                />
                {form.formState.errors.password && (
                  <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>
                )}
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? "Authenticating..." : "Sign In"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* API Configuration Panel */}
        <div className="border rounded-lg bg-card shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setShowApiConfig(v => !v)}
            className="w-full flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>API Server Configuration</span>
            {showApiConfig ? <ChevronUp className="w-3.5 h-3.5 ml-auto" /> : <ChevronDown className="w-3.5 h-3.5 ml-auto" />}
          </button>
          {showApiConfig && (
            <div className="px-4 pb-4 pt-2 border-t space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Backend API Base URL</Label>
                <div className="flex gap-2">
                  <Input
                    data-testid="input-api-url-login"
                    value={apiUrl}
                    onChange={e => setApiUrl(e.target.value)}
                    placeholder="https://your-api.example.com"
                    className="font-mono text-xs"
                  />
                  <Button size="sm" className="shrink-0" onClick={handleSaveApiUrl}>Save</Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Points to your .NET backend API. Default: <code className="font-mono">https://localhost:7144</code>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
