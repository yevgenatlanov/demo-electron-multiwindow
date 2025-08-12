import { cn } from "@/lib/utils";
import { PageContainerProps } from "@/types";

export function PageContainer({
  children,
  className,
  maxWidth = "7xl",
  paddingTop = "lg",
  paddingBottom = "lg",
}: PageContainerProps) {
  const maxWidthClasses = {
    full: "max-w-full",
    "7xl": "max-w-7xl",
    "6xl": "max-w-6xl",
    "5xl": "max-w-5xl",
    "4xl": "max-w-4xl",
  };

  const paddingTopClasses = {
    none: "",
    sm: "pt-4",
    md: "pt-6",
    lg: "pt-8",
    xl: "pt-12",
  };

  const paddingBottomClasses = {
    none: "",
    sm: "pb-4",
    md: "pb-6",
    lg: "pb-8",
    xl: "pb-12",
  };

  return (
    <div
      className={cn(
        maxWidthClasses[maxWidth],
        "mx-auto px-4 sm:px-6 lg:px-8",
        paddingTopClasses[paddingTop],
        paddingBottomClasses[paddingBottom],
        className
      )}
    >
      {children}
    </div>
  );
}
