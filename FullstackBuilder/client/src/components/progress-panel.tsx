import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Circle, Loader2, XCircle } from "lucide-react";
import { GENERATION_STEPS, GenerationStep, GenerationStatus } from "@shared/schema";
import { cn } from "@/lib/utils";

interface ProgressPanelProps {
  steps: GenerationStep[];
  className?: string;
}

export function ProgressPanel({ steps, className }: ProgressPanelProps) {
  const getStepStatus = (stepNumber: number): GenerationStatus => {
    const step = steps.find(s => s.stepNumber === stepNumber);
    return (step?.status as GenerationStatus) || GenerationStatus.PENDING;
  };

  const getStepMessage = (stepNumber: number): string | null => {
    const step = steps.find(s => s.stepNumber === stepNumber);
    return step?.message || null;
  };

  return (
    <Card className={cn("sticky top-4", className)} data-testid="progress-panel">
      <CardHeader className="space-y-1 pb-4">
        <CardTitle className="text-xl font-semibold">Generation Progress</CardTitle>
        <p className="text-sm text-muted-foreground">
          Building your full-stack application
        </p>
      </CardHeader>
      <CardContent className="space-y-0">
        <div className="relative">
          {/* Vertical connector line */}
          <div className="absolute left-4 top-2 bottom-2 w-px bg-border" />
          
          {GENERATION_STEPS.map((stepDef, index) => {
            const status = getStepStatus(stepDef.number);
            const message = getStepMessage(stepDef.number);
            const isLast = index === GENERATION_STEPS.length - 1;

            return (
              <div
                key={stepDef.number}
                className={cn("relative flex gap-4 pb-6", isLast && "pb-0")}
                data-testid={`step-${stepDef.number}`}
              >
                {/* Step indicator */}
                <div className="relative z-10 flex items-center justify-center">
                  {status === GenerationStatus.COMPLETED && (
                    <CheckCircle2 
                      className="h-8 w-8 text-primary" 
                      data-testid={`step-${stepDef.number}-completed`}
                    />
                  )}
                  {status === GenerationStatus.IN_PROGRESS && (
                    <Loader2 
                      className="h-8 w-8 text-primary animate-spin" 
                      data-testid={`step-${stepDef.number}-in-progress`}
                    />
                  )}
                  {status === GenerationStatus.ERROR && (
                    <XCircle 
                      className="h-8 w-8 text-destructive" 
                      data-testid={`step-${stepDef.number}-error`}
                    />
                  )}
                  {status === GenerationStatus.PENDING && (
                    <Circle 
                      className="h-8 w-8 text-muted-foreground/40" 
                      data-testid={`step-${stepDef.number}-pending`}
                    />
                  )}
                </div>

                {/* Step content */}
                <div className="flex-1 pt-1 pb-2">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-xs font-mono">
                      {stepDef.number}
                    </Badge>
                    <h4 className={cn(
                      "font-semibold text-sm",
                      status === GenerationStatus.COMPLETED && "text-foreground",
                      status === GenerationStatus.IN_PROGRESS && "text-primary",
                      status === GenerationStatus.ERROR && "text-destructive",
                      status === GenerationStatus.PENDING && "text-muted-foreground"
                    )}>
                      {stepDef.name}
                    </h4>
                  </div>
                  <p className={cn(
                    "text-sm",
                    status === GenerationStatus.IN_PROGRESS ? "text-foreground" : "text-muted-foreground"
                  )}>
                    {message || stepDef.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
