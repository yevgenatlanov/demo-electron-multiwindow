"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, BookOpen, Eye, Heart, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import PostCard from "@/components/post-card";
import { useBlogWebSocket } from "@/hooks/use-blog-websocket";
import { StatusHeader } from "@/components/status-header";
import { PageContainer } from "@/components/page-container";
import { useI18n } from "@/lib/i18n";

export default function BlogPage() {
  const { t } = useI18n();
  const { blogPosts, isConnected, error, requestBlogPosts } =
    useBlogWebSocket();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "views" | "likes">("date");

  const handleRefresh = () => {
    requestBlogPosts();
    toast.success(t("blog.toasts.refreshing"));
  };

  // filtering and sorting for blog posts
  const filteredPosts = blogPosts
    .filter((post) => {
      if (!post.isPublished) return false;

      const matchesSearch = searchTerm
        ? post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          post.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
          post.author.toLowerCase().includes(searchTerm.toLowerCase())
        : true;

      return matchesSearch;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "views":
          return (b.views || 0) - (a.views || 0);
        case "likes":
          return (b.likes || 0) - (a.likes || 0);
        case "date":
        default:
          return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
    });

  const publishedPosts = blogPosts.filter((post) => post.isPublished);
  const totalViews = publishedPosts.reduce(
    (sum, post) => sum + (post.views || 0),
    0
  );
  const totalLikes = publishedPosts.reduce(
    (sum, post) => sum + (post.likes || 0),
    0
  );

  return (
    <div className="min-h-screen bg-background">
      <PageContainer>
        {/* Header */}
        <StatusHeader
          title={t("blog.title")}
          isConnected={isConnected}
          error={error}
          rightActions={
            <>
              <Button
                onClick={handleRefresh}
                variant="outline"
                size="sm"
                disabled={!isConnected}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                {t("dashboard.buttons.refresh")}
              </Button>
            </>
          }
        />
        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("blog.stats.totalPosts")}
              </CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{publishedPosts.length}</div>
              <p className="text-xs text-muted-foreground">
                {t("blog.stats.publishedArticles")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("blog.stats.totalViews")}
              </CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {totalViews.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                {t("blog.stats.acrossAllPosts")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("blog.stats.totalLikes")}
              </CardTitle>
              <Heart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalLikes}</div>
              <p className="text-xs text-muted-foreground">
                {t("blog.stats.communityEngagement")}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{t("blog.management.title")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder={t("blog.management.searchPlaceholder")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="flex gap-2">
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as "date" | "views" | "likes")
                  }
                  className="px-3 py-2 border border-input bg-background rounded-md text-sm"
                >
                  <option value="date">
                    {t("blog.management.sortByDate")}
                  </option>
                  <option value="views">
                    {t("blog.management.sortByViews")}
                  </option>
                  <option value="likes">
                    {t("blog.management.sortByLikes")}
                  </option>
                </select>

                <Button
                  onClick={requestBlogPosts}
                  variant="outline"
                  disabled={!isConnected}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  {t("blog.management.refresh")}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Blog Posts Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {t("blog.noPostsFound.title")}
              </h3>
              <p className="text-muted-foreground">
                {isConnected
                  ? t("blog.noPostsFound.tryAdjusting")
                  : t("blog.noPostsFound.connecting")}
              </p>
            </div>
          ) : (
            filteredPosts.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </div>
      </PageContainer>
    </div>
  );
}
