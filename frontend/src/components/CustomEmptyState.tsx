import { cn, EmptyState } from "@heroui/react";
import { Package2, type LucideIcon } from "lucide-react";

function CustomEmptyState({
  icon = Package2,
  title,
  description,
  iconSize = 24,
  iconContainerClassName = "",
  textContainerClassName = "",
  containerClassName = "",
  titleClassName = "",
  descriptionClassName = "",
  iconClassName = "",
  actions,
}: {
  icon?: LucideIcon;
  title: string;
  description: string;
  iconSize?: number;
  iconContainerClassName?: string;
  textContainerClassName?: string;
  containerClassName?: string;
  iconClassName?: string;
  titleClassName?: string;
  descriptionClassName?: string;
  actions?: React.ReactNode;
}) {
  const Icon = icon;

  return (
    <EmptyState
      className={cn(
        "text-foreground flex min-h-40 w-full flex-col items-center justify-center gap-4 text-center",
        containerClassName,
      )}
    >
      <span
        className={cn(
          "p-2 rounded-2xl bg-background-secondary",
          iconContainerClassName,
        )}
      >
        <Icon size={iconSize} className={iconClassName} />
      </span>
      <div className={textContainerClassName}>
        <h4
          className={cn(
            "text-xl text-foreground font-outfit font-medium",
            titleClassName,
          )}
        >
          {title}
        </h4>
        <span className={cn("text-sm text-muted", descriptionClassName)}>
          {description}
        </span>
      </div>
      {actions && <div>{actions}</div>}
    </EmptyState>
  );
}

export default CustomEmptyState;
