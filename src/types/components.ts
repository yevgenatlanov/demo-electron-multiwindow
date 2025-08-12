import React from "react";

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  date: string;
  author: string;
  tags?: string[];
  coverImage?: string;
  readTime: string;
  content?: string;
  isPublished: boolean;
  views?: number;
  likes?: number;
  category?: string;
}

export interface StatusHeaderProps {
  title: string;
  isConnected: boolean;
  error?: string | null;
  rightActions?: React.ReactNode;
  onRefresh?: () => void;
  actions?: React.ReactNode;
  className?: string;
}

export interface PageContainerProps {
  children: React.ReactNode;
  className?: string;
  maxWidth?: "full" | "7xl" | "6xl" | "5xl" | "4xl";
  paddingTop?: "none" | "sm" | "md" | "lg" | "xl";
  paddingBottom?: "none" | "sm" | "md" | "lg" | "xl";
  noPadding?: boolean;
}

export interface PostCardProps {
  post: BlogPost;
}
