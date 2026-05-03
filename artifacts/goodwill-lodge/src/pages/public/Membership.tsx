import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateInquiry } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { CheckCircle } from "lucide-react";

const schema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  heardAboutUs: z.string().optional(),
  message: z.string().optional(),
  consentGiven: z.boolean().refine(v => v === true, "You must provide consent to submit"),
});

type FormValues = z.infer<typeof schema>;

export default function Membership() {
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();
  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { consentGiven: false },
  });

  const createInquiry = useCreateInquiry({
    mutation: {
      onSuccess: () => setSubmitted(true),
      onError: () => toast({ title: "Error", description: "Failed to submit inquiry. Please try again.", variant: "destructive" }),
    },
  });

  const consentGiven = watch("consentGiven");

  function onSubmit(data: FormValues) {
    createInquiry.mutate({ data });
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-card border-b border-border py-20">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm tracking-widest uppercase text-muted-foreground mb-4">Join Our Brotherhood</p>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-primary mb-6">Membership Inquiry</h1>
          <div className="w-24 h-1 bg-primary mx-auto"></div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16 max-w-5xl">
        <div className="grid md:grid-cols-2 gap-16">
          <div>
            <h2 className="font-serif text-2xl font-bold text-primary mb-6">Why Join Goodwill Lodge?</h2>
            <div className="space-y-6">
              {[
                { title: "Brotherhood", desc: "Join a lifelong fellowship of men dedicated to mutual support, friendship, and moral improvement." },
                { title: "Community Service", desc: "Participate in meaningful charitable work that uplifts Ferris and the surrounding communities." },
                { title: "Personal Growth", desc: "Develop leadership skills, self-discipline, and moral character through Masonic teachings." },
                { title: "Legacy", desc: "Become part of a historic tradition dating back to 1947, carrying forward Prince Hall Masonry's proud legacy." },
                { title: "Civic Engagement", desc: "Connect with civic leaders and professionals committed to making our community better." },
              ].map((item, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary text-xs font-bold">{i + 1}</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">{item.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 p-6 bg-card border border-border rounded-xl">
              <h3 className="font-serif font-bold text-foreground mb-3">General Eligibility</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2"><span className="text-primary mt-0.5">•</span><span>Must be a man of good moral character</span></li>
                <li className="flex items-start gap-2"><span className="text-primary mt-0.5">•</span><span>Must believe in a Supreme Being</span></li>
                <li className="flex items-start gap-2"><span className="text-primary mt-0.5">•</span><span>Must come of your own free will</span></li>
                <li className="flex items-start gap-2"><span className="text-primary mt-0.5">•</span><span>Must be recommended by existing members</span></li>
              </ul>
              <p className="text-xs text-muted-foreground mt-4 italic">Submitting this form begins the inquiry process only. No dues or fees are associated with submitting an inquiry.</p>
            </div>
          </div>

          <div>
            {submitted ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-16">
                <CheckCircle className="w-16 h-16 text-primary mb-6" />
                <h2 className="font-serif text-2xl font-bold text-primary mb-4">Inquiry Submitted</h2>
                <p className="text-muted-foreground leading-relaxed max-w-sm">
                  Thank you for your interest in Goodwill Lodge No. 313. A member of our lodge will be in touch with you soon. We look forward to speaking with you.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div>
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input id="fullName" {...register("fullName")} className="mt-1" placeholder="Your full name" />
                  {errors.fullName && <p className="text-destructive text-sm mt-1">{errors.fullName.message}</p>}
                </div>
                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input id="email" type="email" {...register("email")} className="mt-1" placeholder="your@email.com" />
                  {errors.email && <p className="text-destructive text-sm mt-1">{errors.email.message}</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" {...register("phone")} className="mt-1" placeholder="(555) 000-0000" />
                  </div>
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input id="city" {...register("city")} className="mt-1" placeholder="Your city" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="state">State</Label>
                  <Input id="state" {...register("state")} className="mt-1" placeholder="TX" />
                </div>
                <div>
                  <Label htmlFor="heardAboutUs">How did you hear about us?</Label>
                  <Input id="heardAboutUs" {...register("heardAboutUs")} className="mt-1" placeholder="Friend, family, community event..." />
                </div>
                <div>
                  <Label htmlFor="message">Message (optional)</Label>
                  <Textarea id="message" {...register("message")} className="mt-1" rows={4} placeholder="Tell us a bit about yourself and your interest in Masonry..." />
                </div>
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="consent"
                    checked={consentGiven}
                    onCheckedChange={v => setValue("consentGiven", v as boolean)}
                    className="mt-0.5"
                  />
                  <Label htmlFor="consent" className="text-sm text-muted-foreground leading-relaxed cursor-pointer">
                    I consent to being contacted by Goodwill Lodge No. 313 regarding my membership inquiry. I understand this is an initial inquiry only, with no commitments or fees required.
                  </Label>
                </div>
                {errors.consentGiven && <p className="text-destructive text-sm">{errors.consentGiven.message}</p>}
                <Button
                  type="submit"
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  disabled={createInquiry.isPending}
                >
                  {createInquiry.isPending ? "Submitting..." : "Submit Inquiry"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
