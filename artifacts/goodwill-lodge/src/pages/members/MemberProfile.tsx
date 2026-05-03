import { useGetMe, useChangePassword, getGetMeQueryKey } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

const schema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
  confirmPassword: z.string(),
}).refine(d => d.newPassword === d.confirmPassword, { message: "Passwords do not match", path: ["confirmPassword"] });

type FormValues = z.infer<typeof schema>;

export default function MemberProfile() {
  const { data: user, isLoading } = useGetMe();
  const { toast } = useToast();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const changePassword = useChangePassword({
    mutation: {
      onSuccess: () => {
        toast({ title: "Password updated successfully" });
        reset();
      },
      onError: (err: any) => toast({
        title: "Error",
        description: err?.response?.data?.error || "Failed to update password",
        variant: "destructive",
      }),
    },
  });

  function onSubmit(data: FormValues) {
    changePassword.mutate({ data: { currentPassword: data.currentPassword, newPassword: data.newPassword } });
  }

  if (isLoading) return <div className="p-6 space-y-4">{[1,2,3,4].map(i => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="p-6 max-w-2xl space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-primary">My Profile</h1>
        <p className="text-muted-foreground mt-1">Your account information</p>
      </div>

      <div className="bg-card border border-border rounded-xl p-6">
        <h2 className="font-serif text-lg font-bold text-foreground mb-4">Account Details</h2>
        <div className="grid grid-cols-2 gap-6 text-sm">
          <div>
            <span className="text-muted-foreground uppercase tracking-wide text-xs">First Name</span>
            <p className="font-medium text-foreground mt-1">{user?.firstName}</p>
          </div>
          <div>
            <span className="text-muted-foreground uppercase tracking-wide text-xs">Last Name</span>
            <p className="font-medium text-foreground mt-1">{user?.lastName}</p>
          </div>
          <div>
            <span className="text-muted-foreground uppercase tracking-wide text-xs">Email</span>
            <p className="font-medium text-foreground mt-1">{user?.email}</p>
          </div>
          <div>
            <span className="text-muted-foreground uppercase tracking-wide text-xs">Role</span>
            <p className="font-medium text-foreground mt-1 capitalize">{user?.role?.replace(/_/g, " ")}</p>
          </div>
          <div>
            <span className="text-muted-foreground uppercase tracking-wide text-xs">Status</span>
            <p className={`font-medium mt-1 capitalize ${user?.status === "active" ? "text-primary" : "text-muted-foreground"}`}>{user?.status}</p>
          </div>
          <div>
            <span className="text-muted-foreground uppercase tracking-wide text-xs">Member Since</span>
            <p className="font-medium text-foreground mt-1">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long" }) : "—"}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-6">
        <h2 className="font-serif text-lg font-bold text-foreground mb-4">Change Password</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-sm">
          <div>
            <Label htmlFor="currentPassword">Current Password</Label>
            <Input id="currentPassword" type="password" {...register("currentPassword")} className="mt-1" />
            {errors.currentPassword && <p className="text-destructive text-xs mt-1">{errors.currentPassword.message}</p>}
          </div>
          <div>
            <Label htmlFor="newPassword">New Password</Label>
            <Input id="newPassword" type="password" {...register("newPassword")} className="mt-1" />
            {errors.newPassword && <p className="text-destructive text-xs mt-1">{errors.newPassword.message}</p>}
          </div>
          <div>
            <Label htmlFor="confirmPassword">Confirm New Password</Label>
            <Input id="confirmPassword" type="password" {...register("confirmPassword")} className="mt-1" />
            {errors.confirmPassword && <p className="text-destructive text-xs mt-1">{errors.confirmPassword.message}</p>}
          </div>
          <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90" disabled={changePassword.isPending}>
            {changePassword.isPending ? "Updating..." : "Update Password"}
          </Button>
        </form>
      </div>
    </div>
  );
}
