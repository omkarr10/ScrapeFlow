"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SparklesIcon, LoaderIcon, PlusIcon, PencilIcon, Lightbulb } from "lucide-react";
import { useTRPC } from "@/trpc/client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { useReactFlow } from "@xyflow/react";
import { convertAIWorkflowToReactFlow } from "@/modules/workflows/lib/workflow-converter";
import type {
  AIGenerationMode,
  ExistingWorkflowContext,
} from "@/modules/workflows/lib/ai-workflow-generator";
import type { AppNode, AppNodeData } from "@/modules/workflows/types";

interface Props {
  workflowId: string;
}

const AIWorkflowGeneratorDialog = ({ workflowId }: Props) => {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [credentialId, setCredentialId] = useState("");
  const [mode, setMode] = useState<AIGenerationMode>("replace");
  const trpc = useTRPC();
  const { getNodes, getEdges, setNodes, setEdges, fitView } =
    useReactFlow<AppNode>();

  // Check if there's an existing workflow
  const currentNodes = getNodes();
  const currentEdges = getEdges();
  const hasExistingWorkflow = currentNodes.length > 0;

  // Convert current workflow to context format for AI
  const existingWorkflowContext = useMemo(():
    | ExistingWorkflowContext
    | undefined => {
    if (!hasExistingWorkflow) return undefined;

    // Create index map for nodes
    const nodeIndexMap = new Map<string, number>();
    currentNodes.forEach((node, index) => {
      nodeIndexMap.set(node.id, index);
    });

    return {
      nodes: currentNodes.map((node, index) => {
        // Convert all input values to strings (backend expects Record<string, string>)
        const inputs: Record<string, string> = {};
        if (node.data.inputs) {
          Object.entries(node.data.inputs).forEach(([key, value]) => {
            // Convert any value type to string
            if (value === null || value === undefined) {
              inputs[key] = "";
            } else if (typeof value === "object") {
              inputs[key] = JSON.stringify(value);
            } else {
              inputs[key] = String(value);
            }
          });
        }

        return {
          index,
          type: node.data.type,
          label: node.data.type,
          inputs,
        };
      }),
      connections: currentEdges
        .map((edge) => {
          const fromIndex = nodeIndexMap.get(edge.source);
          const toIndex = nodeIndexMap.get(edge.target);
          if (fromIndex === undefined || toIndex === undefined) return null;
          return {
            from: { index: fromIndex, output: edge.sourceHandle || "" },
            to: { index: toIndex, input: edge.targetHandle || "" },
          };
        })
        .filter((conn): conn is NonNullable<typeof conn> => conn !== null),
    };
  }, [currentNodes, currentEdges, hasExistingWorkflow]);

  // Fetch user's AI credentials
  const { data: credentialsData, isLoading: loadingCredentials } = useQuery(
    trpc.credentials.getMany.queryOptions({ page: 1, pageSize: 100 })
  );

  const generateMutation = useMutation(
    trpc.workflows.generateWithAI.mutationOptions({
      onSuccess: async (aiWorkflow) => {
        // Convert AI structure to ReactFlow format
        const reactFlowWorkflow = convertAIWorkflowToReactFlow(aiWorkflow);

        // Apply to canvas
        setNodes(reactFlowWorkflow.nodes);
        setEdges(reactFlowWorkflow.edges);

        // Auto-layout
        setTimeout(() => {
          fitView({ padding: 0.2, duration: 400 });
        }, 100);

        toast.success(
          aiWorkflow.description || "Workflow generated successfully!"
        );
        setOpen(false);
        setPrompt("");
      },
      onError: (error) => {
        toast.error(error.message || "Failed to generate workflow");
      },
    })
  );

  const handleGenerate = () => {
    if (!prompt.trim()) {
      toast.error("Please describe what you want to automate");
      return;
    }

    if (!credentialId) {
      toast.error("Please select AI credentials");
      return;
    }

    generateMutation.mutate({
      userPrompt: prompt,
      credentialId,
      mode,
      existingWorkflow: mode === "modify" ? existingWorkflowContext : undefined,
    });
  };

  const credentials = credentialsData?.items || [];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <SparklesIcon className="size-4" />
          Generate with AI
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <SparklesIcon className="size-5" />
            Generate Workflow with AI
          </DialogTitle>
          <DialogDescription>
            Describe what you want to automate, and AI will create the workflow
            for you.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4 overflow-y-auto no-scrollbar flex-1">
          {/* Mode Selection - Only show if there's an existing workflow */}
          {hasExistingWorkflow && (
            <div className="space-y-2">
              <Label>Generation Mode</Label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={mode === "replace" ? "default" : "outline"}
                  className="justify-start h-[50px]"
                  size="lg"
                  onClick={() => setMode("replace")}
                  disabled={generateMutation.isPending}
                >
                  <PlusIcon className="size-4 mr-2" />
                  <div className="text-left">
                    <div className="font-medium">Replace</div>
                    <div className="text-xs opacity-70">
                      Create new workflow
                    </div>
                  </div>
                </Button>
                <Button
                  type="button"
                  variant={mode === "modify" ? "default" : "outline"}
                  className="justify-start h-[50px]"
                  size="lg"
                  onClick={() => setMode("modify")}
                  disabled={generateMutation.isPending}
                >
                  <PencilIcon className="size-4 mr-2" />
                  <div className="text-left">
                    <div className="font-medium">Modify</div>
                    <div className="text-xs opacity-70">
                      Edit current workflow
                    </div>
                  </div>
                </Button>
              </div>
            </div>
          )}

          {/* Credential Selection */}
          <div className="space-y-2">
            <Label htmlFor="credential">AI Credentials</Label>
            {loadingCredentials ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <LoaderIcon className="size-4 animate-spin" />
                Loading credentials...
              </div>
            ) : credentials.length === 0 ? (
              <div className="text-sm text-muted-foreground">
                No AI credentials found.{" "}
                <a href="/credentials" className="text-primary underline">
                  Add credentials
                </a>{" "}
                first.
              </div>
            ) : (
              <Select
                value={credentialId}
                onValueChange={setCredentialId}
                disabled={generateMutation.isPending}
              >
                <SelectTrigger id="credential" className="w-full ">
                  <SelectValue placeholder="Select AI credentials" />
                </SelectTrigger>
                <SelectContent>
                  {credentials.map((cred) => (
                    <SelectItem key={cred.id} value={cred.id}>
                      {cred.name} ({cred.type})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Prompt Input */}
          <div className="space-y-2">
            <Label htmlFor="prompt">
              {mode === "modify"
                ? "What changes do you want?"
                : "What do you want to automate?"}
            </Label>
            <Textarea
              id="prompt"
              placeholder={
                mode === "modify"
                  ? "Example: Add a filter to only keep items with price > $50, then add a delay between requests"
                  : "Example: Scrape product prices from an e-commerce site, extract the title and price, then export to CSV"
              }
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={6}
              className="resize-none min-h-[120px] max-h-[200px]"
              disabled={generateMutation.isPending}
            />
          </div>

          {/* Tips Section */}
          <div className="bg-muted p-3 rounded-md text-sm">
            <p className="font-medium mb-2"><Lightbulb /> Tips for better results:</p>
            {mode === "modify" ? (
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Say "add X after Y" to insert new tasks</li>
                <li>Say "remove the X task" to delete tasks</li>
                <li>Say "change the selector to..." to modify inputs</li>
                <li>AI sees your current workflow structure</li>
              </ul>
            ) : (
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Be specific about what data you want to extract</li>
                <li>Mention CSS selectors if you know them</li>
                <li>Include the target website URL</li>
                <li>Describe the final output format you need</li>
              </ul>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={generateMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleGenerate}
            disabled={
              generateMutation.isPending ||
              !prompt.trim() ||
              !credentialId ||
              credentials.length === 0
            }
          >
            {generateMutation.isPending ? (
              <>
                <LoaderIcon className="animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <SparklesIcon />
                Generate
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AIWorkflowGeneratorDialog;
