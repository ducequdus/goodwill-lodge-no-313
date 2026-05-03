import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateContactMessage, useGetLodgeSettings } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { CheckCircle, Mail, Phone, MapPin, ExternalLink } from "lucide-react";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().optional(),
  topic: z.string().optional(),
  message: z.string().min(10, "Message must be at least 10 characters"),
  consentGiven: z.boolean().refine(v => v === true, "You must provide consent to submit"),
});

type FormValues = z.infer<typeof schema>;

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();
  const { data: settings } = useGetLodgeSettings();

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { consentGiven: false },
  });

  const createMessage = useCreateContactMessage({
    mutation: {
      onSuccess: () => setSubmitted(true),
      onError: () => toast({ title: "Error", description: "Failed to send message. Please try again.", variant: "destructive" }),
    },
  });

  const consentGiven = watch("consentGiven");

  function onSubmit(data: FormValues) {
    createMessage.mutate({ data });
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-card border-b border-border py-20">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm tracking-widest uppercase text-muted-foreground mb-4">Get In Touch</p>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-primary mb-6">Contact Us</h1>
          <div className="w-24 h-1 bg-primary mx-auto"></div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16 max-w-5xl">
        <div className="grid md:grid-cols-2 gap-16">
          <div>
            <h2 className="font-serif text-2xl font-bold text-primary mb-8">Reach Out to Us</h2>
            <div className="space-y-6">
              {settings?.contactEmail && (
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground uppercase tracking-wide">Email</p>
                    <a href={`mailto:${settings.contactEmail}`} className="text-foreground hover:text-primary transition-colors">
                      {settings.contactEmail}
                    </a>
                  </div>
                </div>
              )}
              {settings?.contactPhone && (
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground uppercase tracking-wide">Phone</p>
                    <a href={`tel:${settings.contactPhone}`} className="text-foreground hover:text-primary transition-colors">
                      {settings.contactPhone}
                    </a>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground uppercase tracking-wide">Location</p>
                  <p className="text-foreground">Ferris, Texas</p>
                </div>
              </div>
            </div>

            <div className="mt-10 p-6 bg-card border border-border rounded-xl">
              <h3 className="font-serif text-lg font-bold text-foreground mb-3">Grand Lodge</h3>
              <p className="text-muted-foreground text-sm mb-4">
                We are a chartered lodge under the Most Worshipful Prince Hall Grand Lodge of Texas.
              </p>
              <a
                href="https://www.mwphglotx.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-primary hover:text-primary/80 text-sm font-medium transition-colors"
              >
                Visit MWPHGLTX Official Website <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            {submitted ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-16">
                <CheckCircle className="w-16 h-16 text-primary mb-6" />
                <h2 className="font-serif text-2xl font-bold text-primary mb-4">Message Received</h2>
                <p className="text-muted-foreground leading-relaxed max-w-sm">
                  Thank you for contacting Goodwill Lodge No. 313. We will respond to your inquiry as soon as possible.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div>
                  <Label htmlFor="name">Your Name *</Label>
                  <Input id="name" {...register("name")} className="mt-1" placeholder="Full name" />
                  {errors.name && <p className="text-destructive text-sm mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input id="email" type="email" {...register("email")} className="mt-1" placeholder="your@email.com" />
                  {errors.email && <p className="text-destructive text-sm mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <Label htmlFor="phone">Phone (optional)</Label>
                  <Input id="phone" {...register("phone")} className="mt-1" placeholder="(555) 000-0000" />
                </div>
                <div>
                  <Label htmlFor="topic">Topic</Label>
                  <Input id="topic" {...register("topic")} className="mt-1" placeholder="General inquiry, Events, Membership..." />
                </div>
                <div>
                  <Label htmlFor="message">Message *</Label>
                  <Textarea id="message" {...register("message")} className="mt-1" rows={5} placeholder="Your message here..." />
                  {errors.message && <p className="text-destructive text-sm mt-1">{errors.message.message}</p>}
                </div>
                <div className="flex items-start gap-3">
                  <Checkbox id="consent" checked={consentGiven} onCheckedChange={v => setValue("consentGiven", v as boolean)} className="mt-0.5" />
                  <Label htmlFor="consent" className="text-sm text-muted-foreground leading-relaxed cursor-pointer">
                    I consent to being contacted by Goodwill Lodge No. 313 regarding my inquiry.
                  </Label>
                </div>
                {errors.consentGiven && <p className="text-destructive text-sm">{errors.consentGiven.message}</p>}
                <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90" disabled={createMessage.isPending}>
                  {createMessage.isPending ? "Sending..." : "Send Message"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
