import { useState, useEffect } from "react";
import {
  useGetProfile, getGetProfileQueryKey,
  useUpdateProfile,
  useAuthChangePassword,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Save, Lock, User } from "lucide-react";
import { toast } from "sonner";

export default function Profile() {
  const qc = useQueryClient();
  const { data: profile, isLoading } = useGetProfile({ query: { queryKey: getGetProfileQueryKey() } });
  const updateMutation = useUpdateProfile();
  const changePwdMutation = useAuthChangePassword();

  const p = profile as any;
  const [form, setForm] = useState({ fullName: "", phoneNumber: "" });
  const [pwdForm, setPwdForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });

  useEffect(() => {
    if (p) {
      setForm({
        fullName: p.fullName || `${p.firstName || ""} ${p.lastName || ""}`.trim(),
        phoneNumber: p.phoneNumber || p.phone || "",
      });
    }
  }, [profile]);

  const pf = (k: string) => ({ value: pwdForm[k as keyof typeof pwdForm] || "", onChange: (e: any) => setPwdForm({ ...pwdForm, [k]: e.target.value }) });

  const initials = (form.fullName || "U").split(" ").map((n: string) => n[0]).slice(0, 2).join("").toUpperCase();

  const handleSave = () => {
    updateMutation.mutate({ data: { fullName: form.fullName, phoneNumber: form.phoneNumber || undefined } }, {
      onSuccess: () => { toast.success("Profile updated"); qc.invalidateQueries({ queryKey: getGetProfileQueryKey() }); },
      onError: (e: any) => toast.error(e?.message || "Failed to update profile"),
    });
  };

  const handleChangePwd = () => {
    if (!pwdForm.newPassword) { toast.error("New password is required"); return; }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) { toast.error("Passwords don't match"); return; }
    changePwdMutation.mutate({ data: { currentPassword: pwdForm.currentPassword, newPassword: pwdForm.newPassword, confirmPassword: pwdForm.confirmPassword } }, {
      onSuccess: () => { toast.success("Password changed successfully"); setPwdForm({ currentPassword: "", newPassword: "", confirmPassword: "" }); },
      onError: (e: any) => toast.error(e?.message || "Failed to change password"),
    });
  };

  if (isLoading) {
    return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}</div>;
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Profile</h2>
        <p className="text-muted-foreground">Manage your account information</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16">
              <AvatarFallback className="text-xl bg-primary text-primary-foreground">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle>{form.fullName || p?.email}</CardTitle>
              <CardDescription>{p?.email}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-4 h-4 text-muted-foreground" />
            <span className="font-medium text-sm">Personal Information</span>
          </div>
          <div className="space-y-4">
            <div className="space-y-1">
              <Label>Full Name</Label>
              <Input
                data-testid="input-profile-full-name"
                value={form.fullName}
                onChange={e => setForm({ ...form, fullName: e.target.value })}
                placeholder="Your full name"
              />
            </div>
            <div className="space-y-1">
              <Label>Email</Label>
              <Input type="email" value={p?.email || ""} disabled className="bg-muted" />
              <p className="text-xs text-muted-foreground">Email cannot be changed here</p>
            </div>
            <div className="space-y-1">
              <Label>Phone Number</Label>
              <Input
                data-testid="input-profile-phone"
                value={form.phoneNumber}
                onChange={e => setForm({ ...form, phoneNumber: e.target.value })}
                placeholder="+1 234 567 8900"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button data-testid="button-save-profile" disabled={updateMutation.isPending} onClick={handleSave}>
              <Save className="w-4 h-4 mr-2" />
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-muted-foreground" />
            <CardTitle className="text-base">Change Password</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label>Current Password</Label>
            <Input data-testid="input-current-password" type="password" autoComplete="current-password" {...pf("currentPassword")} />
          </div>
          <div className="space-y-1">
            <Label>New Password</Label>
            <Input data-testid="input-new-password" type="password" autoComplete="new-password" {...pf("newPassword")} />
          </div>
          <div className="space-y-1">
            <Label>Confirm New Password</Label>
            <Input data-testid="input-confirm-password" type="password" autoComplete="new-password" {...pf("confirmPassword")} />
          </div>
          <div className="flex justify-end">
            <Button data-testid="button-change-password" variant="outline" disabled={changePwdMutation.isPending} onClick={handleChangePwd}>
              {changePwdMutation.isPending ? "Changing..." : "Change Password"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
