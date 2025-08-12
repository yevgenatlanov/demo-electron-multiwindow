"use client";

import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Eye, Heart, Calendar, User } from "lucide-react";
import { PostCardProps } from "@/types";

export default function PostCard({ post }: PostCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow p-0 flex flex-col h-full">
      {post.coverImage && (
        <div className="aspect-video overflow-hidden">
          <Image
            src={post.coverImage}
            alt={post.title}
            width={400}
            height={225}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}

      <CardHeader className="p-4 pb-2">
        <div className="flex items-center justify-between mb-2">
          {post.category && (
            <Badge variant="secondary" className="text-xs">
              {post.category}
            </Badge>
          )}
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Eye className="h-3 w-3" />
              {post.views || 0}
            </div>
            <div className="flex items-center gap-1">
              <Heart className="h-3 w-3" />
              {post.likes || 0}
            </div>
          </div>
        </div>

        <CardTitle className="text-lg line-clamp-2 leading-tight">
          {post.title}
        </CardTitle>
      </CardHeader>

      <CardContent className="p-4 pt-0 flex flex-col flex-1">
        <p className="text-sm text-muted-foreground mb-auto line-clamp-4">
          {post.excerpt}
        </p>

        {/* Author and date glued to bottom */}
        <div className="flex items-center justify-between text-xs text-muted-foreground mt-6 pt-4 border-t border-border">
          <div className="flex items-center gap-1">
            <User className="h-3 w-3" />
            {post.author}
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {formatDate(post.date)}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
