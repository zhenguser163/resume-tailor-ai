import { Badge } from "@/components/ui/badge";

interface KeywordBadgesProps {
  title: string;
  items: string[];
  variant?: "default" | "secondary" | "destructive" | "outline";
}

export function KeywordBadges({ title, items, variant = "secondary" }: KeywordBadgesProps) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-slate-700">{title}</p>
      <div className="flex flex-wrap gap-2">
        {items.length ? (
          items.map((item) => (
            <Badge key={`${title}-${item}`} variant={variant}>
              {item}
            </Badge>
          ))
        ) : (
          <p className="text-sm text-slate-500">暂无数据</p>
        )}
      </div>
    </div>
  );
}
