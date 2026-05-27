import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface ScoreCardProps {
  score: number;
}

export function ScoreCard({ score }: ScoreCardProps) {
  const colorClass = score >= 80 ? "text-emerald-600" : score >= 60 ? "text-amber-600" : "text-rose-600";

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">简历匹配度评分</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className={`text-3xl font-bold ${colorClass}`}>{score}</p>
        <Progress value={score} className="h-2" />
      </CardContent>
    </Card>
  );
}
