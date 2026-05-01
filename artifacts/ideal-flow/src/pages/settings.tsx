import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useGetSettings, useUpdateSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";
import { useTheme } from "@/components/theme-provider";
import { Loader2, Save, User as UserIcon, Bell, Palette, Globe, LayoutDashboard } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const settingsSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  username: z.string().min(2, "Username must be at least 2 characters"),
  bio: z.string().optional(),
  instagramUrl: z.string().url("Must be a valid URL").or(z.literal("")).optional(),
  youtubeUrl: z.string().url("Must be a valid URL").or(z.literal("")).optional(),
  pinterestUrl: z.string().url("Must be a valid URL").or(z.literal("")).optional(),
  emailNotifications: z.boolean().default(true),
  pushNotifications: z.boolean().default(true),
  autoPublish: z.boolean().default(false),
  theme: z.enum(["light", "dark", "system"]).default("system"),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

export default function Settings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { setTheme, theme: currentTheme } = useTheme();

  const { data: settings, isLoading } = useGetSettings();
  const updateMutation = useUpdateSettings();

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      name: "",
      username: "",
      bio: "",
      instagramUrl: "",
      youtubeUrl: "",
      pinterestUrl: "",
      emailNotifications: true,
      pushNotifications: true,
      autoPublish: false,
      theme: "system",
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        name: settings.name || "",
        username: settings.username || "",
        bio: settings.bio || "",
        instagramUrl: settings.instagramUrl || "",
        youtubeUrl: settings.youtubeUrl || "",
        pinterestUrl: settings.pinterestUrl || "",
        emailNotifications: settings.emailNotifications ?? true,
        pushNotifications: settings.pushNotifications ?? true,
        autoPublish: settings.autoPublish ?? false,
        theme: (settings.theme as any) || "system",
      });
    }
  }, [settings, form]);

  const onSubmit = (data: SettingsFormValues) => {
    updateMutation.mutate({ data: data as any }, {
      onSuccess: (updatedSettings) => {
        toast({ title: "Settings Saved", description: "Your preferences have been updated." });
        queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
        if (data.theme) {
          setTheme(data.theme);
        }
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to save settings.", variant: "destructive" });
      }
    });
  };

  return (
    <AppLayout>
      <div className="p-8 max-w-4xl mx-auto w-full space-y-8 pb-24">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your account, studio preferences, and connections.</p>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <Skeleton className="h-[400px] w-full" />
            <Skeleton className="h-[300px] w-full" />
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              {/* Profile Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><UserIcon className="size-5 text-primary" /> Profile Information</CardTitle>
                  <CardDescription>Update your personal and studio details.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center gap-6">
                    <div className="size-20 rounded-full bg-primary/10 flex items-center justify-center text-primary font-serif text-2xl font-bold border-2 border-primary/20">
                      {form.watch("name")?.charAt(0) || "I"}
                    </div>
                    <Button variant="outline" type="button">Change Avatar</Button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl><Input placeholder="Jane Doe" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Studio Username</FormLabel>
                          <FormControl><Input placeholder="@janedesigns" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="bio"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bio</FormLabel>
                        <FormControl><Textarea placeholder="Tell us about your design studio..." className="resize-none" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="space-y-4 pt-4">
                    <h3 className="text-sm font-medium">Social Links</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FormField control={form.control} name="instagramUrl" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Instagram</FormLabel>
                          <FormControl><Input placeholder="https://instagram.com/..." {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="youtubeUrl" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">YouTube</FormLabel>
                          <FormControl><Input placeholder="https://youtube.com/..." {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="pinterestUrl" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Pinterest</FormLabel>
                          <FormControl><Input placeholder="https://pinterest.com/..." {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Preferences */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Palette className="size-5 text-primary" /> Appearance</CardTitle>
                  <CardDescription>Customize how IDEAL FLOW looks on your device.</CardDescription>
                </CardHeader>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="theme"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            value={field.value}
                            className="grid grid-cols-3 gap-4"
                          >
                            <FormItem>
                              <FormLabel className="[&:has([data-state=checked])>div]:border-primary [&:has([data-state=checked])>div]:bg-primary/5 cursor-pointer">
                                <FormControl>
                                  <RadioGroupItem value="light" className="sr-only" />
                                </FormControl>
                                <div className="border-2 rounded-lg p-4 flex flex-col items-center gap-3 transition-all hover:border-primary/50">
                                  <div className="size-10 rounded-full bg-white border shadow-sm flex items-center justify-center">
                                    <div className="size-4 rounded-full bg-amber-400" />
                                  </div>
                                  <span className="font-medium">Light</span>
                                </div>
                              </FormLabel>
                            </FormItem>
                            <FormItem>
                              <FormLabel className="[&:has([data-state=checked])>div]:border-primary [&:has([data-state=checked])>div]:bg-primary/5 cursor-pointer">
                                <FormControl>
                                  <RadioGroupItem value="dark" className="sr-only" />
                                </FormControl>
                                <div className="border-2 rounded-lg p-4 flex flex-col items-center gap-3 transition-all hover:border-primary/50">
                                  <div className="size-10 rounded-full bg-slate-950 border shadow-sm flex items-center justify-center">
                                    <div className="size-4 rounded-full bg-slate-400" />
                                  </div>
                                  <span className="font-medium">Dark</span>
                                </div>
                              </FormLabel>
                            </FormItem>
                            <FormItem>
                              <FormLabel className="[&:has([data-state=checked])>div]:border-primary [&:has([data-state=checked])>div]:bg-primary/5 cursor-pointer">
                                <FormControl>
                                  <RadioGroupItem value="system" className="sr-only" />
                                </FormControl>
                                <div className="border-2 rounded-lg p-4 flex flex-col items-center gap-3 transition-all hover:border-primary/50">
                                  <div className="size-10 rounded-full bg-gradient-to-tr from-slate-950 to-white border shadow-sm flex items-center justify-center" />
                                  <span className="font-medium">System</span>
                                </div>
                              </FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Notifications */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Bell className="size-5 text-primary" /> Notifications & Automation</CardTitle>
                  <CardDescription>Control how and when we alert you.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="emailNotifications"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Email Notifications</FormLabel>
                          <FormDescription>Receive emails about generation completion and stats.</FormDescription>
                        </div>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="pushNotifications"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Push Notifications</FormLabel>
                          <FormDescription>Receive push alerts on your devices.</FormDescription>
                        </div>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="autoPublish"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm border-primary/20 bg-primary/5">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base text-primary">Auto-Publish Approved Content</FormLabel>
                          <FormDescription>Automatically publish content once you mark it as 'Approved'.</FormDescription>
                        </div>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <div className="flex justify-end gap-4">
                <Button variant="outline" type="button" onClick={() => form.reset()}>Cancel</Button>
                <Button type="submit" className="gap-2" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} 
                  Save Changes
                </Button>
              </div>
            </form>
          </Form>
        )}
      </div>
    </AppLayout>
  );
}