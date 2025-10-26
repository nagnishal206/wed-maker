import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PromptInput } from "@/components/prompt-input";
import { Code2, Zap, Rocket, Shield, Eye, Download, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function LandingPage() {
  const [, setLocation] = useLocation();
  const { user, signIn } = useAuth();
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async (prompt: string) => {
    if (!user) {
      try {
        await signIn();
        // After sign-in, the user can re-click generate
      } catch (error) {
        console.error("Sign-in failed:", error);
      }
      return;
    }
    
    setIsGenerating(true);
    try {
      const response = await apiRequest("POST", "/api/generate", { prompt });
      // Navigate to workspace with the new project ID
      setLocation(`/workspace?project=${response.projectId}`);
    } catch (error) {
      console.error("Generation failed:", error);
      toast({
        title: "Generation Failed",
        description: error instanceof Error ? error.message : "Failed to generate application",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const features = [
    {
      icon: Code2,
      title: "AI-Powered Code Generation",
      description: "Generate complete backend APIs, frontend components, and routing logic using GPT-5"
    },
    {
      icon: Zap,
      title: "Instant Full-Stack Setup",
      description: "Get Node.js backend with Express, React frontend with Next.js, and all configurations in seconds"
    },
    {
      icon: Shield,
      title: "Authentication Built-In",
      description: "Firebase Auth or NextAuth.js integration with login, signup, and session management"
    },
    {
      icon: Eye,
      title: "Live Code Editor",
      description: "Monaco Editor integration with syntax highlighting for viewing and editing generated code"
    },
    {
      icon: Download,
      title: "Export & Deploy",
      description: "Download your complete project or deploy directly to Vercel with one click"
    },
    {
      icon: Rocket,
      title: "Production Ready",
      description: "Generated code follows best practices with proper validation, error handling, and security"
    }
  ];

  const steps = [
    { number: 1, title: "Describe Your App", description: "Enter a detailed prompt about the application you want to build" },
    { number: 2, title: "AI Generates Code", description: "GPT-5 analyzes your requirements and creates backend, frontend, and configs" },
    { number: 3, title: "Review & Customize", description: "View generated code in Monaco Editor and make any adjustments" },
    { number: 4, title: "Deploy or Export", description: "One-click deployment to Vercel or download the complete project" }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-6 mx-auto max-w-7xl">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-primary text-primary-foreground">
              <Code2 className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold">AI Full-Stack Builder</span>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <Button onClick={() => setLocation("/workspace")} data-testid="button-workspace">
                Go to Workspace
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={signIn} data-testid="button-signin">
                Sign In with Google
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-background" />
        <div className="container relative px-6 py-24 mx-auto max-w-7xl">
          <div className="mx-auto max-w-4xl text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border bg-card text-sm font-medium">
              <Sparkles className="h-4 w-4 text-primary" />
              Powered by GPT-5
            </div>
            <h1 className="text-5xl font-bold tracking-tight sm:text-6xl bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
              Transform Ideas into Full-Stack Apps Instantly
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              AI-powered platform that generates complete applications from simple prompts. 
              Create backend, frontend, authentication, and deployment-ready code in seconds.
            </p>
          </div>
        </div>
      </section>

      {/* Prompt Input Section */}
      <section className="border-b bg-muted/30">
        <div className="container px-6 py-16 mx-auto max-w-4xl">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-2">Start Building Your App</h2>
            <p className="text-muted-foreground">
              Describe your application and watch AI generate it for you
            </p>
          </div>
          <PromptInput onGenerate={handleGenerate} isGenerating={isGenerating} />
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-background">
        <div className="container px-6 mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Everything You Need to Build Fast</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              From backend APIs to frontend components, authentication to deployment — 
              all generated automatically
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="hover-elevate transition-all" data-testid={`feature-${index}`}>
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-sm leading-relaxed">
                      {feature.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 border-y bg-muted/30">
        <div className="container px-6 mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground text-lg">
              From prompt to production in four simple steps
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative" data-testid={`step-${index}`}>
                {/* Connector line (hidden on last item and mobile) */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-6 left-full w-full h-px bg-border -z-10" />
                )}
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="flex items-center justify-center h-12 w-12 rounded-full bg-primary text-primary-foreground text-xl font-bold">
                    {step.number}
                  </div>
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="container px-6 mx-auto max-w-4xl">
          <Card className="border-2 bg-gradient-to-br from-card to-muted/20">
            <CardContent className="p-12 text-center space-y-6">
              <h2 className="text-4xl font-bold">Ready to Build Your App?</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Join developers using AI to accelerate their full-stack development workflow
              </p>
              <Button 
                size="lg" 
                className="text-lg px-8 py-6 h-auto"
                onClick={user ? () => setLocation("/workspace") : signIn}
                data-testid="button-get-started"
              >
                <Rocket className="mr-2 h-5 w-5" />
                Get Started Free
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 bg-muted/30">
        <div className="container px-6 mx-auto max-w-7xl">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              © 2025 AI Full-Stack Builder. Powered by GPT-5 & Firebase.
            </p>
            <div className="flex items-center gap-2">
              <Code2 className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium">Built with AI</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Sparkles({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 3L13.5 7.5L18 9L13.5 10.5L12 15L10.5 10.5L6 9L10.5 7.5L12 3Z" fill="currentColor"/>
      <path d="M19 12L19.5 13.5L21 14L19.5 14.5L19 16L18.5 14.5L17 14L18.5 13.5L19 12Z" fill="currentColor"/>
      <path d="M19 4L19.5 5.5L21 6L19.5 6.5L19 8L18.5 6.5L17 6L18.5 5.5L19 4Z" fill="currentColor"/>
    </svg>
  );
}
