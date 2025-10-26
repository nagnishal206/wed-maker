import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CodeFile } from "@shared/schema";
import { Code2, FileCode, Folder, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import Editor from "@monaco-editor/react";

interface CodeEditorProps {
  files: CodeFile[];
  className?: string;
}

export function CodeEditor({ files, className }: CodeEditorProps) {
  const backendFiles = files.filter(f => f.fileType === "backend");
  const frontendFiles = files.filter(f => f.fileType === "frontend");
  const configFiles = files.filter(f => f.fileType === "config");

  const [selectedBackendFile, setSelectedBackendFile] = useState(backendFiles[0]?.id || "");
  const [selectedFrontendFile, setSelectedFrontendFile] = useState(frontendFiles[0]?.id || "");
  const [selectedConfigFile, setSelectedConfigFile] = useState(configFiles[0]?.id || "");

  const renderFileTree = (files: CodeFile[], selectedId: string, onSelect: (id: string) => void) => {
    return (
      <div className="space-y-1 p-2">
        {files.map((file) => (
          <button
            key={file.id}
            onClick={() => onSelect(file.id)}
            className={cn(
              "w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors hover-elevate",
              selectedId === file.id 
                ? "bg-accent text-accent-foreground font-medium" 
                : "text-muted-foreground hover:text-foreground"
            )}
            data-testid={`file-${file.fileName}`}
          >
            <FileCode className="h-4 w-4 flex-shrink-0" />
            <span className="truncate font-mono text-xs">{file.fileName}</span>
          </button>
        ))}
      </div>
    );
  };

  const renderMonacoEditor = (files: CodeFile[], selectedId: string) => {
    const file = files.find(f => f.id === selectedId);
    if (!file) {
      return (
        <div className="flex items-center justify-center h-96 text-muted-foreground">
          <div className="text-center">
            <Code2 className="h-12 w-12 mx-auto mb-2 opacity-20" />
            <p className="text-sm">No file selected</p>
          </div>
        </div>
      );
    }

    return (
      <div className="h-full" data-testid={`code-view-${file.fileName}`}>
        <div className="border-b px-4 py-2 bg-muted/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileCode className="h-4 w-4 text-muted-foreground" />
              <span className="font-mono text-sm">{file.filePath}</span>
              <Badge variant="outline" className="text-xs">{file.language}</Badge>
            </div>
            <Button 
              size="sm" 
              variant="ghost"
              data-testid={`download-${file.fileName}`}
            >
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>
        </div>
        <div className="h-[500px]">
          <Editor
            height="500px"
            language={file.language}
            value={file.content}
            theme="vs-dark"
            options={{
              readOnly: true,
              minimap: { enabled: true },
              fontSize: 14,
              lineNumbers: "on",
              scrollBeyondLastLine: false,
              automaticLayout: true,
              wordWrap: "on",
            }}
          />
        </div>
      </div>
    );
  };

  if (files.length === 0) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center h-96">
          <div className="text-center">
            <Code2 className="h-16 w-16 mx-auto mb-4 text-muted-foreground/20" />
            <h3 className="text-lg font-semibold mb-2">No Code Generated Yet</h3>
            <p className="text-sm text-muted-foreground">
              Start by entering a prompt to generate your application
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className} data-testid="code-editor">
      <CardHeader className="space-y-1">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-semibold">Generated Code</CardTitle>
          <Button size="sm" variant="outline" data-testid="button-export-all">
            <Download className="h-4 w-4 mr-2" />
            Export All
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          View and download your generated application code
        </p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="backend" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-4">
            <TabsTrigger value="backend" data-testid="tab-backend">
              <Folder className="h-4 w-4 mr-2" />
              Backend ({backendFiles.length})
            </TabsTrigger>
            <TabsTrigger value="frontend" data-testid="tab-frontend">
              <Folder className="h-4 w-4 mr-2" />
              Frontend ({frontendFiles.length})
            </TabsTrigger>
            <TabsTrigger value="config" data-testid="tab-config">
              <Folder className="h-4 w-4 mr-2" />
              Config ({configFiles.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="backend" className="mt-0">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-3 border rounded-lg bg-card">
                <div className="p-3 border-b bg-muted/30">
                  <h4 className="text-sm font-semibold">Backend Files</h4>
                </div>
                <ScrollArea className="h-[500px]">
                  {renderFileTree(backendFiles, selectedBackendFile, setSelectedBackendFile)}
                </ScrollArea>
              </div>
              <div className="col-span-9 border rounded-lg bg-card overflow-hidden">
                {renderMonacoEditor(backendFiles, selectedBackendFile)}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="frontend" className="mt-0">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-3 border rounded-lg bg-card">
                <div className="p-3 border-b bg-muted/30">
                  <h4 className="text-sm font-semibold">Frontend Files</h4>
                </div>
                <ScrollArea className="h-[500px]">
                  {renderFileTree(frontendFiles, selectedFrontendFile, setSelectedFrontendFile)}
                </ScrollArea>
              </div>
              <div className="col-span-9 border rounded-lg bg-card overflow-hidden">
                {renderMonacoEditor(frontendFiles, selectedFrontendFile)}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="config" className="mt-0">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-3 border rounded-lg bg-card">
                <div className="p-3 border-b bg-muted/30">
                  <h4 className="text-sm font-semibold">Config Files</h4>
                </div>
                <ScrollArea className="h-[500px]">
                  {renderFileTree(configFiles, selectedConfigFile, setSelectedConfigFile)}
                </ScrollArea>
              </div>
              <div className="col-span-9 border rounded-lg bg-card overflow-hidden">
                {renderMonacoEditor(configFiles, selectedConfigFile)}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
