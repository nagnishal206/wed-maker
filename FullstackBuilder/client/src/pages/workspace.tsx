import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PromptInput } from "@/components/prompt-input";
import { ProgressPanel } from "@/components/progress-panel";
import { CodeEditor } from "@/components/code-editor";
import { Code2, LogOut, Rocket, CheckCircle2, ExternalLink } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { ProjectWithDetails, GenerateAppRequest } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function WorkspacePage() {
  const [, setLocation] = useLocation();
  const searchParams = useSearch();
  const { user, loading, signOut } = useAuth();
  const { toast } = useToast();
  
  // Get project ID from URL query params
  const urlProjectId = new URLSearchParams(searchParams).get("project");
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(urlProjectId);

  // Redirect if not authenticated (use effect to avoid render mutation)
  useEffect(() => {
    if (!loading && !user) {
      setLocation("/");
    }
  }, [user, loading, setLocation]);

  // Update current project when URL changes
  useEffect(() => {
    if (urlProjectId) {
      setCurrentProjectId(urlProjectId);
    }
  }, [urlProjectId]);

  // Don't render until auth is loaded
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Fetch current project if one is selected (with polling for active generation)
  const { data: project, isLoading: projectLoading } = useQuery<ProjectWithDetails>({
    queryKey: ["/api/projects", currentProjectId],
    enabled: !!currentProjectId,
    refetchInterval: (data) => {
      // Poll every 2 seconds if generation is in progress
      if (data && data.steps.some(s => s.status === "in_progress")) {
        return 2000;
      }
      return false;
    },
  });

  // Generate app mutation
  const generateMutation = useMutation({
    mutationFn: async (data: GenerateAppRequest) => {
      return await apiRequest("POST", "/api/generate", data);
    },
    onSuccess: (data: { projectId: string }) => {
      setCurrentProjectId(data.projectId);
      queryClient.invalidateQueries({ queryKey: ["/api/projects", data.projectId] });
      toast({
        title: "Generation Started",
        description: "Your application is being generated. This may take a minute...",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate application. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSignOut = async () => {
    await signOut();
    setLocation("/");
  };

  const handleGenerate = (prompt: string) => {
    generateMutation.mutate({ prompt });
  };

  const isGenerating = generateMutation.isPending || (project && project.steps.some(s => s.status === "in_progress"));
  const isComplete = project && project.steps.every(s => s.status === "completed");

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
            <div className="text-sm text-muted-foreground">
              {user.email}
            </div>
            <Button variant="outline" onClick={handleSignOut} data-testid="button-signout">
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="container px-6 py-8 mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-8 space-y-8">
            {/* Prompt Input */}
            <div>
              <h2 className="text-2xl font-bold mb-4">Create New Application</h2>
              <PromptInput 
                onGenerate={handleGenerate} 
                isGenerating={isGenerating}
              />
            </div>

            {/* Code Editor */}
            {project && (
              <CodeEditor files={project.files} />
            )}

            {/* Deployment Section */}
            {isComplete && (
              <Card data-testid="deployment-card">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-6 w-6 text-primary" />
                    <CardTitle className="text-xl">Deployment Ready</CardTitle>
                  </div>
                  <CardDescription>
                    Your application is ready to deploy or export
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button size="lg" className="w-full" data-testid="button-deploy">
                      <Rocket className="mr-2 h-5 w-5" />
                      Deploy to Vercel
                    </Button>
                    <Button size="lg" variant="outline" className="w-full" data-testid="button-export">
                      <ExternalLink className="mr-2 h-5 w-5" />
                      Export as ZIP
                    </Button>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50 border">
                    <p className="text-sm text-muted-foreground">
                      <strong className="text-foreground">Next steps:</strong> Deploy your application to Vercel for free hosting, 
                      or download the complete project to customize locally and deploy anywhere.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Empty State */}
            {!project && !isGenerating && (
              <Card>
                <CardContent className="flex items-center justify-center h-96">
                  <div className="text-center">
                    <Code2 className="h-16 w-16 mx-auto mb-4 text-muted-foreground/20" />
                    <h3 className="text-lg font-semibold mb-2">No Project Yet</h3>
                    <p className="text-sm text-muted-foreground max-w-sm">
                      Enter a prompt above to start generating your full-stack application
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar - Progress Panel */}
          <div className="lg:col-span-4">
            {project ? (
              <ProgressPanel steps={project.steps} />
            ) : (
              <Card className="sticky top-20">
                <CardHeader>
                  <CardTitle className="text-lg">Quick Start</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold">What can you build?</h4>
                    <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                      <li>Social media platforms</li>
                      <li>E-commerce stores</li>
                      <li>Task management apps</li>
                      <li>Blog platforms</li>
                      <li>Dashboard applications</li>
                      <li>And much more...</li>
                    </ul>
                  </div>
                  <div className="pt-3 border-t space-y-2">
                    <h4 className="text-sm font-semibold">Tips for best results:</h4>
                    <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                      <li>Be specific about features</li>
                      <li>Mention tech preferences</li>
                      <li>Include authentication needs</li>
                      <li>Specify data models if known</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
