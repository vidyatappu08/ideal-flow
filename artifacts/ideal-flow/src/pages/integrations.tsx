import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { 
  useListIntegrations, 
  useConnectIntegration, 
  useDisconnectIntegration,
  getListIntegrationsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link2, Unlink, Globe, Loader2, Users } from "lucide-react";
import { SiInstagram, SiYoutube, SiPinterest, SiTiktok, SiFacebook, SiOpenai } from "react-icons/si";
import { useState } from "react";

const platformIcons: Record<string, any> = {
  instagram: <SiInstagram className="size-6 text-[#E1306C]" />,
  youtube: <SiYoutube className="size-6 text-[#FF0000]" />,
  pinterest: <SiPinterest className="size-6 text-[#E60023]" />,
  chatgpt: <SiOpenai className="size-6 text-[#10A37F]" />,
  webhook: <Globe className="size-6 text-primary" />,
  tiktok: <SiTiktok className="size-6 text-foreground" />,
  facebook: <SiFacebook className="size-6 text-[#1877F2]" />
};

const platformNames: Record<string, string> = {
  instagram: "Instagram",
  youtube: "YouTube",
  pinterest: "Pinterest",
  chatgpt: "ChatGPT",
  webhook: "Custom Webhook",
  tiktok: "TikTok",
  facebook: "Facebook"
};

export default function Integrations() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: integrations, isLoading } = useListIntegrations();
  
  const connectMutation = useConnectIntegration();
  const disconnectMutation = useDisconnectIntegration();

  const [webhookUrl, setWebhookUrl] = useState("");

  const handleConnect = (id: string, platform: string) => {
    connectMutation.mutate({ id, data: { platform, url: webhookUrl } as any }, {
      onSuccess: () => {
        toast({ title: "Connected", description: `Successfully connected to ${platformNames[platform] || platform}.` });
        queryClient.invalidateQueries({ queryKey: getListIntegrationsQueryKey() });
        setWebhookUrl("");
      },
      onError: () => {
        toast({ title: "Connection Failed", description: "An error occurred while connecting.", variant: "destructive" });
      }
    });
  };

  const handleDisconnect = (id: string, platform: string) => {
    disconnectMutation.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Disconnected", description: `Successfully disconnected from ${platformNames[platform] || platform}.` });
        queryClient.invalidateQueries({ queryKey: getListIntegrationsQueryKey() });
      }
    });
  };

  return (
    <AppLayout>
      <div className="p-8 max-w-5xl mx-auto w-full space-y-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Integrations</h1>
          <p className="text-muted-foreground mt-1">Connect your accounts to publish content directly.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <CardHeader className="pb-2 flex-row gap-4 space-y-0 items-start">
                  <Skeleton className="size-12 rounded-lg" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-5 w-1/3" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </CardHeader>
                <CardFooter className="pt-4">
                  <Skeleton className="h-10 w-full" />
                </CardFooter>
              </Card>
            ))
          ) : integrations?.map((integration) => (
            <Card key={integration.id} className={`overflow-hidden transition-all ${integration.connected ? 'border-primary/50 bg-primary/5' : ''}`}>
              <CardHeader className="pb-4 flex-row gap-4 space-y-0 items-start">
                <div className="size-12 rounded-xl bg-background border flex items-center justify-center shadow-sm shrink-0">
                  {platformIcons[integration.platform]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-lg">{integration.name}</CardTitle>
                    {integration.connected ? (
                      <Badge variant="default" className="bg-green-500 hover:bg-green-600 text-white border-0">Connected</Badge>
                    ) : (
                      <Badge variant="secondary">Not Connected</Badge>
                    )}
                  </div>
                  {integration.connected && integration.accountName ? (
                    <CardDescription className="mt-1 flex flex-col gap-1">
                      {integration.accountUrl ? (
                        <a href={integration.accountUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline truncate">
                          @{integration.accountName}
                        </a>
                      ) : (
                        <span className="text-foreground font-medium truncate">@{integration.accountName}</span>
                      )}
                      
                      {integration.followers !== undefined && (
                        <span className="flex items-center gap-1 text-xs">
                          <Users className="size-3" /> {integration.followers.toLocaleString()} followers
                        </span>
                      )}
                    </CardDescription>
                  ) : (
                    <CardDescription className="mt-1">
                      {integration.platform === 'webhook' ? 'Trigger external systems when content is generated.' : `Publish directly to ${integration.name}.`}
                    </CardDescription>
                  )}
                </div>
              </CardHeader>
              
              {integration.platform === 'webhook' && !integration.connected && (
                <CardContent className="pb-2">
                  <Input 
                    placeholder="https://your-api.com/webhook" 
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                  />
                </CardContent>
              )}

              <CardFooter className="bg-muted/30 pt-4">
                {integration.connected ? (
                  <Button 
                    variant="outline" 
                    className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => handleDisconnect(integration.id, integration.platform)}
                    disabled={disconnectMutation.isPending}
                  >
                    {disconnectMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : <Unlink className="size-4 mr-2" />}
                    Disconnect
                  </Button>
                ) : (
                  <Button 
                    variant="default" 
                    className="w-full"
                    onClick={() => handleConnect(integration.id, integration.platform)}
                    disabled={connectMutation.isPending || (integration.platform === 'webhook' && !webhookUrl)}
                  >
                    {connectMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : <Link2 className="size-4 mr-2" />}
                    Connect Account
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}