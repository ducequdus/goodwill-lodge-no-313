import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLogin } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import lodgeLogo from "@assets/att.oo3gbpGpDC_f1tQzFmfL7NA73ca7pmazH8PcISwZP1Y.png_1777793450581.jpeg";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const loginMutation = useLogin({
    mutation: {
      onSuccess: (user) => {
        toast({ title: "Welcome back", description: "Successfully logged in." });
        const adminRoles = ["super_admin", "lodge_admin", "worshipful_master", "secretary", "content_editor"];
        if (adminRoles.includes(user.role)) {
          setLocation("/admin");
        } else {
          setLocation("/members");
        }
        window.location.reload(); // Force full reload to populate AuthContext
      },
      onError: (error: any) => {
        toast({ 
          title: "Login failed", 
          description: error.message || "Invalid credentials. Please try again.",
          variant: "destructive"
        });
      },
      onSettled: () => setIsLoading(false)
    }
  });

  const onSubmit = (data: LoginFormValues) => {
    setIsLoading(true);
    loginMutation.mutate({ data });
  };

  return (
    <div className="container mx-auto px-4 py-24 flex justify-center items-center min-h-[70vh]">
      <div className="w-full max-w-md bg-card border border-border p-8 rounded-lg shadow-xl">
        <div className="flex flex-col items-center mb-8">
          <img src={lodgeLogo} alt="Lodge Logo" className="w-20 h-20 mb-4" />
          <h1 className="font-serif text-3xl font-bold text-primary">Members Login</h1>
          <p className="text-muted-foreground text-sm mt-2 text-center">
            Access the Goodwill Lodge No. 313 members portal
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">Email</FormLabel>
                  <FormControl>
                    <Input placeholder="brother@example.com" {...field} className="bg-background text-foreground border-border" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} className="bg-background text-foreground border-border" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90" disabled={isLoading}>
              {isLoading ? "Signing In..." : "Sign In"}
            </Button>
          </form>
        </Form>
        
        <div className="mt-6 text-center text-sm text-muted-foreground">
          Don't have an account? <Link href="/register" className="text-primary hover:underline">Request access</Link>
        </div>
      </div>
    </div>
  );
}
