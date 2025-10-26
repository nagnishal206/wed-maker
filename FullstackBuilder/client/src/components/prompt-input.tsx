import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";

interface PromptInputProps {
  onGenerate: (prompt: string) => void;
  isGenerating?: boolean;
  className?: string;
}

const EXAMPLE_PROMPTS = [
  "Create a social media web app with login, user profiles, posts, likes, and comments.",
  "Build a task management app with boards, lists, cards, and drag-and-drop functionality.",
  "Create an e-commerce platform with products, shopping cart, checkout, and order tracking.",
  "Build a blog platform with posts, comments, categories, and user authentication.",
];

export function PromptInput({ onGenerate, isGenerating = false, className }: PromptInputProps) {
  const [prompt, setPrompt] = useState("");
  const [showExamples, setShowExamples] = useState(false);

  const handleGenerate = () => {
    if (prompt.trim()) {
      onGenerate(prompt.trim());
    }
  };

  const useExample = (example: string) => {
    setPrompt(example);
    setShowExamples(false);
  };

  const charCount = prompt.length;
  const isEmpty = prompt.trim().length === 0;

  return (
    <Card className={cn("", className)} data-testid="prompt-input-card">
      <CardContent className="p-6 space-y-4">
        <div className="space-y-2">
          <label htmlFor="prompt" className="block text-sm font-medium">
            Describe your application
          </label>
          <div className="relative">
            <Textarea
              id="prompt"
              placeholder="Example: Create a social media web app with login, user profiles, posts, likes, comments. Backend with MongoDB or Firebase, frontend with React + Next.js..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isGenerating}
              className="min-h-32 resize-none pr-16"
              data-testid="input-prompt"
            />
            <div className="absolute bottom-3 right-3 text-xs text-muted-foreground">
              {charCount} chars
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Be specific about features, tech stack preferences, and any special requirements
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            onClick={handleGenerate}
            disabled={isEmpty || isGenerating}
            size="lg"
            className="flex-1"
            data-testid="button-generate"
          >
            {isGenerating ? (
              <>
                <Sparkles className="mr-2 h-5 w-5 animate-pulse" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                Generate App
              </>
            )}
          </Button>
          <Button
            onClick={() => setShowExamples(!showExamples)}
            variant="outline"
            size="lg"
            disabled={isGenerating}
            data-testid="button-examples"
          >
            <Lightbulb className="h-5 w-5" />
          </Button>
        </div>

        {showExamples && (
          <div className="border-t pt-4 space-y-2">
            <h4 className="text-sm font-semibold mb-2">Example Prompts</h4>
            <div className="space-y-2">
              {EXAMPLE_PROMPTS.map((example, index) => (
                <button
                  key={index}
                  onClick={() => useExample(example)}
                  className="w-full text-left p-3 rounded-lg border hover-elevate active-elevate-2 transition-colors"
                  data-testid={`example-${index}`}
                >
                  <p className="text-sm text-foreground">{example}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
