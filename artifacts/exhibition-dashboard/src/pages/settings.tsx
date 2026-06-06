import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Save, Server, Moon, Sun } from "lucide-react";
import { toast } from "sonner";

export default function Settings() {
  const [apiUrl, setApiUrl] = useState(() => localStorage.getItem("api_base_url") || "https://localhost:7144");
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains("dark"));

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }, [isDark]);

  const handleSaveApi = () => {
    localStorage.setItem("api_base_url", apiUrl);
    toast.success("API URL saved — reload to apply");
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
        <p className="text-muted-foreground">Application configuration</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-muted-foreground" />
            <div>
              <CardTitle className="text-base">API Connection</CardTitle>
              <CardDescription>Configure the backend API server URL</CardDescription>
            </div>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-1">
            <Label>API Base URL</Label>
            <div className="flex gap-2">
              <Input
                data-testid="input-api-url"
                value={apiUrl}
                onChange={e => setApiUrl(e.target.value)}
                placeholder="https://localhost:7144"
                className="font-mono"
              />
              <Button data-testid="button-save-api-url" onClick={handleSaveApi}>
                <Save className="w-4 h-4 mr-2" />Save
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">The .NET backend API base URL. Changes take effect after page reload.</p>
          </div>
          <div className="flex items-center justify-between py-2 px-3 bg-muted/50 rounded-md">
            <div>
              <p className="text-sm font-medium">Current Status</p>
              <p className="text-xs text-muted-foreground font-mono">{apiUrl}</p>
            </div>
            <Badge variant="outline">Configured</Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Appearance</CardTitle>
          <CardDescription>Customize the interface appearance</CardDescription>
        </CardHeader>
        <Separator />
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              <div>
                <p className="text-sm font-medium">Dark Mode</p>
                <p className="text-xs text-muted-foreground">Switch between light and dark theme</p>
              </div>
            </div>
            <Switch data-testid="switch-dark-mode" checked={isDark} onCheckedChange={setIsDark} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">About ExpoManager</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <div className="flex justify-between"><span>Version</span><span className="font-mono">1.0.0</span></div>
          <div className="flex justify-between"><span>Frontend</span><span>React + Vite</span></div>
          <div className="flex justify-between"><span>Backend</span><span>.NET Web API</span></div>
        </CardContent>
      </Card>
    </div>
  );
}
