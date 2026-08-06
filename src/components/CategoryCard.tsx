import { cn } from "@/lib/utils";

interface CategoryCardProps {
  name: string;
  icon: React.ReactNode;
  image?: string;
  className?: string;
}

export function CategoryCard({ name, icon, image, className }: CategoryCardProps) {
  return (
    <div
      className={cn(
        "group flex flex-col items-center gap-3 rounded-2xl bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg cursor-pointer",
        className
      )}
    >
      <div className="relative h-20 w-20 overflow-hidden rounded-full bg-gradient-to-br from-primary/10 to-primary/5 group-hover:from-primary/20 group-hover:to-primary/10">
        {image ? (
          <img
            src={image}
            alt={name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">{icon}</div>
        )}
      </div>
      <span className="text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
        {name}
      </span>
    </div>
  );
}
