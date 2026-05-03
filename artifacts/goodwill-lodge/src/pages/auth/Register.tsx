import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRegister } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useLocation } from "wouter";
import { useState } from "react";
import { CheckCircle } from "lucide-react";
import lodgeLogo from "@assets/att.oo3gbpGpDC_f1tQzFmfL7NA73ca7pmazH8PcISwZP1Y.png_1777793450581.jpeg";

const schema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Valid email required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
  phone: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
}).refine(d => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type FormValues = z.infer<typeof schema>;

export default function Register() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const registerMutation = useRegister({
    mutation: {
      onSuccess: () => setSubmitted(true),
      onError: (err: any) => setError(err?.response?.data?.error || "Registration failed. Please try again."),
    },
  });

  function onSubmit({ confirmPassword, ...data }: FormValues) {
    setError(null);
    registerMutation.mutate({ data });
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md text-center">
          <CheckCircle className="w-16 h-16 text-primary mx-auto mb-6" />
          <h2 className="font-serif text-2xl font-bold text-primary mb-4">Registration Submitted</h2>
          <p className="text-muted-foreground mb-8">
            Your account is pending approval by lodge administration. You will be notified once your account is activated.
          </p>
          <Link href="/">
            <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground">Return to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <img src={lodgeLogo} alt="Lodge Logo" className="w-16 h-16 object-contain mx-auto mb-4" />
          <h1 className="font-serif text-2xl font-bold text-primary">Create Member Account</h1>
          <p className="text-muted-foreground text-sm mt-2">Goodwill Lodge No. 313</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-8">
          {error && (
            <div className="bg-destructive/10 border border-destructive text-destructive p-3 rounded-lg text-sm mb-6">{error}</div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name *</Label>
                <Input id="firstName" {...register("firstName")} className="mt-1" />
                {errors.firstName && <p className="text-destructive text-xs mt-1">{errors.firstName.message}</p>}
              </div>
              <div>
                <Label htmlFor="lastName">Last Name *</Label>
                <Input id="lastName" {...register("lastName")} className="mt-1" />
                {errors.lastName && <p className="text-destructive text-xs mt-1">{errors.lastName.message}</p>}
              </div>
            </div>
            <div>
              <Label htmlFor="email">Email Address *</Label>
              <Input id="email" type="email" {...register("email")} className="mt-1" />
              {errors.email && <p className="text-destructive text-xs mt-1">{errors.email.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="password">Password *</Label>
                <Input id="password" type="password" {...register("password")} className="mt-1" />
                {errors.password && <p className="text-destructive text-xs mt-1">{errors.password.message}</p>}
              </div>
              <div>
                <Label htmlFor="confirmPassword">Confirm Password *</Label>
                <Input id="confirmPassword" type="password" {...register("confirmPassword")} className="mt-1" />
                {errors.confirmPassword && <p className="text-destructive text-xs mt-1">{errors.confirmPassword.message}</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" {...register("phone")} className="mt-1" placeholder="(555) 000-0000" />
              </div>
              <div>
                <Label htmlFor="city">City</Label>
                <Input id="city" {...register("city")} className="mt-1" />
              </div>
            </div>
            <div>
              <Label htmlFor="state">State</Label>
              <Input id="state" {...register("state")} className="mt-1" placeholder="TX" />
            </div>

            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 mt-2"
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending ? "Creating Account..." : "Create Account"}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:underline font-medium">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
