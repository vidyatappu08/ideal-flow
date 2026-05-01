import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { 
  Heart, 
  Eye, 
  Bookmark, 
  Video, 
  Image as ImageIcon,
  TrendingUp,
  BarChart,
  Award
} from "lucide-react";
import { useListHistory, useGetHistoryStats } from "@workspace/api-client-react";
import { format } from "date-fns";

export default function History() {
  const [activeTab, setActiveTab] = useState<string>("all");
  
  const { data: stats, isLoading: statsLoading } = useGetHistoryStats();
  const { data: historyResponse, isLoading: historyLoading } = useListHistory({});

  const filteredItems = historyResponse?.items.filter(item => {
    if (activeTab === "all") return true;
    return item.status === activeTab;
  }) || [];

  return (
    <AppLayout>
      <div className="p-8 max-w-7xl mx-auto w-full space-y-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Generation History</h1>
          <p className="text-muted-foreground mt-1">Review your past content and overall performance.</p>
        </div>

        {/* Stats Header */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {statsLoading ? (
             Array.from({ length: 4 }).map((_, i) => (
               <Card key={i}>
                 <CardHeader className="pb-2"><Skeleton className="h-4 w-1/2" /></CardHeader>
                 <CardContent><Skeleton className="h-8 w-1/3 mb-1" /><Skeleton className="h-3 w-1/2" /></CardContent>
               </Card>
             ))
          ) : stats ? (
            <>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Generated</CardTitle>
                  <BarChart className="size-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalGenerated}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">This Month</CardTitle>
                  <TrendingUp className="size-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.thisMonth}</div>
                  <p className="text-xs text-muted-foreground mt-1">{stats.thisWeek} this week</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Top Style</CardTitle>
                  <Award className="size-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold capitalize">{stats.topStyle.replace('_', ' ')}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Avg. Engagement</CardTitle>
                  <Heart className="size-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.avgEngagement.toFixed(1)}%</div>
                </CardContent>
              </Card>
            </>
          ) : null}
        </div>

        {/* History List */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList>
                <TabsTrigger value="all">All Generations</TabsTrigger>
                <TabsTrigger value="draft">Drafts</TabsTrigger>
                <TabsTrigger value="published">Published</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {historyLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-20 border rounded-xl bg-muted/20">
              <p className="text-muted-foreground">No history records found for this filter.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredItems.map((item) => (
                <Card key={item.id} className="overflow-hidden hover:shadow-md transition-shadow">
                  <div className="flex flex-col sm:flex-row h-full">
                    <div className="w-full sm:w-48 h-32 sm:h-auto bg-muted relative shrink-0">
                      {item.thumbnailUrl ? (
                        <img src={item.thumbnailUrl} alt={item.title} className="w-full h-full object-cover" />
                      ) : (
                         <div className="w-full h-full flex items-center justify-center">
                           {item.contentType === 'video' ? <Video className="size-6 text-muted-foreground/50" /> : <ImageIcon className="size-6 text-muted-foreground/50" />}
                         </div>
                      )}
                      <div className="absolute top-2 right-2">
                        <Badge variant="secondary" className="bg-background/90 backdrop-blur-sm">
                          {item.status}
                        </Badge>
                      </div>
                    </div>
                    <CardContent className="flex-1 p-6 flex flex-col justify-center">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold text-lg line-clamp-1">{item.title}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-1 mt-1">{item.prompt || "No prompt recorded"}</p>
                        </div>
                        <div className="text-xs text-muted-foreground whitespace-nowrap ml-4">
                          {format(new Date(item.createdAt), 'MMM d, yyyy')}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                          <Badge variant="outline" className="capitalize">{item.contentType}</Badge>
                          {item.style && <Badge variant="outline" className="capitalize hidden sm:inline-flex">{item.style.replace('_', ' ')}</Badge>}
                          {item.platforms && item.platforms.length > 0 && (
                            <span className="ml-2 hidden md:inline-flex">
                              Published to {item.platforms.join(", ")}
                            </span>
                          )}
                        </div>
                        <div className="flex gap-4 text-sm font-medium">
                          <div className="flex items-center gap-1.5"><Heart className="size-4 text-muted-foreground" /> {item.likes || 0}</div>
                          <div className="flex items-center gap-1.5"><Eye className="size-4 text-muted-foreground" /> {item.views || 0}</div>
                          <div className="flex items-center gap-1.5"><Bookmark className="size-4 text-muted-foreground" /> {item.saves || 0}</div>
                        </div>
                      </div>
                    </CardContent>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}