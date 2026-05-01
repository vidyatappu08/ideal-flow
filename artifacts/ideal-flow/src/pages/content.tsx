import { useState } from "react";
import { useLocation } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Video, Image as ImageIcon, Heart, Eye, Bookmark, Clock, 
  MoreHorizontal, Download, Share2, Trash2, Edit3, Loader2, Play
} from "lucide-react";
import { 
  useListContent, 
  useGetContent,
  useUpdateContent,
  useDeleteContent,
  usePublishContent,
  useRegenerateContent,
  getListContentQueryKey,
  getGetContentQueryKey
} from "@workspace/api-client-react";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";

export default function Content() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const idFromUrl = searchParams.get("id");

  const [activeTab, setActiveTab] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string | null>(idFromUrl);

  const { data: contentResponse, isLoading } = useListContent({
    status: activeTab !== "all" ? activeTab as any : undefined,
    type: typeFilter !== "all" ? typeFilter as any : undefined,
  });

  return (
    <AppLayout>
      <div className="p-8 max-w-7xl mx-auto w-full flex flex-col h-full min-h-0">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 shrink-0">
          <div>
            <h1 className="text-3xl font-serif font-bold text-foreground">Content Gallery</h1>
            <p className="text-muted-foreground mt-1">Manage and publish your generated assets.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setLocation("/automation")}>New Generation</Button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between gap-4 mb-6 shrink-0">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
            <TabsList>
              <TabsTrigger value="all">All Content</TabsTrigger>
              <TabsTrigger value="draft">Drafts</TabsTrigger>
              <TabsTrigger value="approved">Approved</TabsTrigger>
              <TabsTrigger value="published">Published</TabsTrigger>
            </TabsList>
          </Tabs>

          <Tabs value={typeFilter} onValueChange={setTypeFilter} className="w-full md:w-auto">
            <TabsList>
              <TabsTrigger value="all">All Types</TabsTrigger>
              <TabsTrigger value="image">Images</TabsTrigger>
              <TabsTrigger value="video">Videos</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex-1 overflow-y-auto pb-20">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="aspect-[4/5] w-full rounded-none" />
                  <CardContent className="p-4">
                    <Skeleton className="h-5 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : contentResponse?.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-border rounded-xl">
              <div className="size-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <ImageIcon className="size-8 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold mb-2">No content found</h2>
              <p className="text-muted-foreground mb-6">Try adjusting your filters or generate something new.</p>
              <Button onClick={() => setLocation("/automation")}>Generate Content</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {contentResponse?.items.map((item) => (
                <Card 
                  key={item.id} 
                  className="overflow-hidden cursor-pointer group hover:shadow-lg transition-all hover:border-primary/50"
                  onClick={() => setSelectedId(item.id)}
                >
                  <div className="relative aspect-[4/5] bg-muted overflow-hidden">
                    {item.contentType === 'video' && item.mediaUrl ? (
                      <>
                        <video
                          src={item.mediaUrl}
                          poster={item.thumbnailUrl || undefined}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          muted
                          loop
                          playsInline
                          onMouseEnter={e => (e.currentTarget as HTMLVideoElement).play()}
                          onMouseLeave={e => { const v = e.currentTarget as HTMLVideoElement; v.pause(); v.currentTime = 0; }}
                        />
                        <div className="absolute inset-0 flex items-center justify-center opacity-100 group-hover:opacity-0 transition-opacity pointer-events-none">
                          <div className="size-12 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white">
                            <Play className="size-5 fill-current ml-1" />
                          </div>
                        </div>
                      </>
                    ) : item.thumbnailUrl ? (
                      <img 
                        src={item.thumbnailUrl} 
                        alt={item.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="size-8 text-muted-foreground/50" />
                      </div>
                    )}
                    
                    <div className="absolute top-2 right-2 flex gap-1">
                      <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm shadow-sm border-0 capitalize">
                        {item.status}
                      </Badge>
                      <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm shadow-sm border-0 size-6 p-0 flex items-center justify-center">
                        {item.contentType === 'video' ? <Video className="size-3" /> : <ImageIcon className="size-3" />}
                      </Badge>
                    </div>

                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 pt-12">
                      <div className="flex gap-4 text-white/90 text-xs font-medium">
                        <div className="flex items-center gap-1.5"><Heart className="size-3" /> {item.likes || 0}</div>
                        <div className="flex items-center gap-1.5"><Eye className="size-3" /> {item.views || 0}</div>
                        <div className="flex items-center gap-1.5"><Bookmark className="size-3" /> {item.saves || 0}</div>
                      </div>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-medium text-sm line-clamp-1 group-hover:text-primary transition-colors">{item.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <Clock className="size-3" />
                      {format(new Date(item.createdAt), 'MMM d, yyyy')}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {selectedId && (
          <ContentEditorModal 
            id={selectedId} 
            onClose={() => setSelectedId(null)} 
          />
        )}
      </div>
    </AppLayout>
  );
}

function ContentEditorModal({ id, onClose }: { id: string; onClose: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: content, isLoading } = useGetContent(id, {
    query: { enabled: !!id, queryKey: getGetContentQueryKey(id) }
  });

  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [platforms, setPlatforms] = useState<string[]>([]);

  // Init state from data
  if (content && caption === "" && content.aiCaption) {
    setCaption(content.aiCaption);
    setHashtags(content.hashtags?.join(" ") || "");
  }

  const updateMutation = useUpdateContent();
  const publishMutation = usePublishContent();
  const deleteMutation = useDeleteContent();

  const handleSave = () => {
    updateMutation.mutate({
      id,
      data: {
        aiCaption: caption,
        hashtags: hashtags.split(" ").filter(h => h.trim().length > 0),
        status: "approved"
      }
    }, {
      onSuccess: () => {
        toast({ title: "Saved", description: "Content updated successfully." });
        queryClient.invalidateQueries({ queryKey: getListContentQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetContentQueryKey(id) });
      }
    });
  };

  const handlePublish = () => {
    if (platforms.length === 0) {
      toast({ title: "Select platforms", description: "Please select at least one platform.", variant: "destructive" });
      return;
    }
    
    publishMutation.mutate({
      id,
      data: {
        platforms: platforms as any[]
      }
    }, {
      onSuccess: () => {
        toast({ title: "Published", description: "Content has been queued for publishing." });
        queryClient.invalidateQueries({ queryKey: getListContentQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetContentQueryKey(id) });
        onClose();
      }
    });
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this content?")) {
      deleteMutation.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "Deleted", description: "Content deleted successfully." });
          queryClient.invalidateQueries({ queryKey: getListContentQueryKey() });
          onClose();
        }
      });
    }
  };

  const togglePlatform = (p: string) => {
    setPlatforms(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]);
  };

  return (
    <Dialog open={!!id} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-5xl w-full p-0 overflow-hidden border-0 gap-0 shadow-2xl">
        <div className="flex flex-col md:flex-row h-[85vh] max-h-[800px]">
          {/* Left Side - Preview */}
          <div className="w-full md:w-1/2 bg-muted flex items-center justify-center p-6 relative">
            {isLoading ? (
              <Skeleton className="w-full max-w-sm aspect-[9/16] rounded-xl" />
            ) : content ? (
              <div className="relative w-full max-w-[320px] aspect-[9/16] rounded-xl overflow-hidden shadow-2xl ring-1 ring-border/50 bg-background flex flex-col">
                <div className="h-10 bg-background/80 backdrop-blur border-b flex items-center px-4 gap-2 z-10 shrink-0">
                  <div className="size-6 rounded-full bg-primary flex items-center justify-center text-[10px] text-primary-foreground font-bold">IF</div>
                  <span className="text-xs font-semibold">Ideal Flow Studio</span>
                </div>
                <div className="flex-1 relative bg-black">
                  {content.contentType === 'video' && content.mediaUrl ? (
                    <video
                      src={content.mediaUrl}
                      poster={content.thumbnailUrl || undefined}
                      className="w-full h-full object-cover"
                      controls
                      autoPlay
                      muted
                      loop
                      playsInline
                    />
                  ) : content.mediaUrl || content.thumbnailUrl ? (
                    <img src={content.mediaUrl || content.thumbnailUrl} className="w-full h-full object-cover" alt={content.title} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/50">No media available</div>
                  )}
                </div>
              </div>
            ) : null}
          </div>

          {/* Right Side - Editor */}
          <div className="w-full md:w-1/2 flex flex-col bg-card border-l h-full">
            <div className="px-6 py-4 border-b flex items-center justify-between shrink-0 bg-background/50 backdrop-blur sticky top-0 z-10">
              <div>
                <DialogTitle className="text-xl font-serif">{content?.title || "Loading..."}</DialogTitle>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="capitalize">{content?.status}</Badge>
                  <span className="text-xs text-muted-foreground">{format(new Date(content?.createdAt || Date.now()), 'PPp')}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon" onClick={handleDelete}><Trash2 className="size-4 text-destructive" /></Button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-32 w-full" />
                </div>
              ) : content ? (
                <>
                  <div className="space-y-3">
                    <Label className="flex items-center gap-2"><Edit3 className="size-4" /> AI Generated Caption</Label>
                    <Textarea 
                      className="min-h-[120px] resize-none"
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                    />
                  </div>

                  <div className="space-y-3">
                    <Label>Hashtags</Label>
                    <Input 
                      value={hashtags}
                      onChange={(e) => setHashtags(e.target.value)}
                      placeholder="#interiordesign #modernhome"
                    />
                  </div>

                  <div className="space-y-4 pt-4 border-t">
                    <Label>Publish to Platforms</Label>
                    <div className="flex flex-wrap gap-3">
                      {["instagram", "tiktok", "youtube", "pinterest"].map(p => (
                        <div 
                          key={p}
                          onClick={() => togglePlatform(p)}
                          className={`px-4 py-2 rounded-lg border-2 cursor-pointer transition-all ${platforms.includes(p) ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'}`}
                        >
                          <span className="capitalize font-medium text-sm">{p}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {content.prompt && (
                    <div className="p-4 bg-muted/50 rounded-lg space-y-2">
                      <Label className="text-xs text-muted-foreground uppercase tracking-wider">Original Prompt</Label>
                      <p className="text-sm font-medium">{content.prompt}</p>
                    </div>
                  )}
                </>
              ) : null}
            </div>

            <div className="p-6 border-t bg-background shrink-0 flex items-center justify-between gap-4">
              <Button variant="outline" className="gap-2" onClick={() => window.open(content?.mediaUrl, '_blank')}>
                <Download className="size-4" /> Download
              </Button>
              <div className="flex gap-2 w-full sm:w-auto">
                <Button variant="secondary" onClick={handleSave} disabled={updateMutation.isPending}>
                  {updateMutation.isPending && <Loader2 className="size-4 animate-spin mr-2" />}
                  Save Draft
                </Button>
                <Button className="gap-2 w-full sm:w-auto" onClick={handlePublish} disabled={publishMutation.isPending || platforms.length === 0}>
                  {publishMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : <Share2 className="size-4" />}
                  Publish Now
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}