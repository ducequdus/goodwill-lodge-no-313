import { useGetLodgeSettings, useUpdateLodgeSettings, getGetLodgeSettingsQueryKey } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function LodgeSettings() {
  const { data: settings, isLoading } = useGetLodgeSettings();
  const { toast } = useToast();
  const qc = useQueryClient();

  const { register, handleSubmit, reset, formState: { isDirty } } = useForm({
    defaultValues: {
      lodgeName: "",
      lodgeNumber: "",
      establishedDate: "",
      city: "",
      state: "",
      jurisdiction: "",
      missionStatement: "",
      grandLodgeUrl: "",
      contactEmail: "",
      contactPhone: "",
      facebookUrl: "",
      instagramUrl: "",
      twitterUrl: "",
      youtubeUrl: "",
      footerText: "",
    },
  });

  useEffect(() => {
    if (settings) reset(settings as any);
  }, [settings, reset]);

  const updateSettings = useUpdateLodgeSettings({
    mutation: {
      onSuccess: () => {
        toast({ title: "Settings saved successfully" });
        qc.invalidateQueries({ queryKey: getGetLodgeSettingsQueryKey() });
      },
      onError: () => toast({ title: "Error", description: "Failed to save settings", variant: "destructive" }),
    },
  });

  function onSubmit(data: any) {
    updateSettings.mutate({ data });
  }

  if (isLoading) return <div className="p-6 space-y-4">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-primary">Lodge Information</h1>
        <p className="text-muted-foreground mt-1">Edit the lodge's public-facing information and settings</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-foreground">Basic Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Lodge Name</Label>
              <Input {...register("lodgeName")} className="mt-1" />
            </div>
            <div>
              <Label>Lodge Number</Label>
              <Input {...register("lodgeNumber")} className="mt-1" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Established Date</Label>
              <Input {...register("establishedDate")} className="mt-1" placeholder="August 23, 1947" />
            </div>
            <div>
              <Label>City</Label>
              <Input {...register("city")} className="mt-1" />
            </div>
          </div>
          <div>
            <Label>State</Label>
            <Input {...register("state")} className="mt-1" />
          </div>
          <div>
            <Label>Jurisdiction</Label>
            <Input {...register("jurisdiction")} className="mt-1" />
          </div>
          <div>
            <Label>Mission Statement</Label>
            <Textarea {...register("missionStatement")} className="mt-1" rows={4} />
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-foreground">Contact & Links</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Contact Email</Label>
              <Input {...register("contactEmail")} type="email" className="mt-1" />
            </div>
            <div>
              <Label>Contact Phone</Label>
              <Input {...register("contactPhone")} className="mt-1" />
            </div>
          </div>
          <div>
            <Label>Grand Lodge URL</Label>
            <Input {...register("grandLodgeUrl")} className="mt-1" placeholder="https://www.mwphglotx.org/" />
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-foreground">Social Media</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Facebook</Label>
              <Input {...register("facebookUrl")} className="mt-1" placeholder="https://facebook.com/..." />
            </div>
            <div>
              <Label>Instagram</Label>
              <Input {...register("instagramUrl")} className="mt-1" placeholder="https://instagram.com/..." />
            </div>
            <div>
              <Label>Twitter / X</Label>
              <Input {...register("twitterUrl")} className="mt-1" placeholder="https://twitter.com/..." />
            </div>
            <div>
              <Label>YouTube</Label>
              <Input {...register("youtubeUrl")} className="mt-1" placeholder="https://youtube.com/..." />
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <h2 className="font-serif text-lg font-bold text-foreground">Footer</h2>
          <div>
            <Label>Footer Text</Label>
            <Textarea {...register("footerText")} className="mt-1" rows={3} placeholder="Footer disclaimer or additional info..." />
          </div>
        </div>

        <Button
          type="submit"
          className="bg-primary text-primary-foreground hover:bg-primary/90"
          disabled={updateSettings.isPending || !isDirty}
        >
          {updateSettings.isPending ? "Saving..." : "Save Settings"}
        </Button>
      </form>
    </div>
  );
}
