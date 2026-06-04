"use client";

import { useTRPC } from "@/trpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  CredentialGetOne,
  CredentialType,
  CredentialTypeConfig,
} from "../../types";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

// Form schema - value is optional to allow updates without providing it
const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  type: z.nativeEnum(CredentialType),
  value: z.string().optional(),
  baseUrl: z.string().optional(),
  model: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface CredentialFormProps {
  onSuccess?: (id?: string) => void;
  onCancel?: () => void;
  initialValues?: CredentialGetOne;
}

export const CredentialForm = ({
  onSuccess,
  onCancel,
  initialValues,
}: CredentialFormProps) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [showValue, setShowValue] = useState(false);

  const createCredential = useMutation(
    trpc.credentials.create.mutationOptions({
      onSuccess: async (data) => {
        await queryClient.invalidateQueries(
          trpc.credentials.getMany.queryOptions({})
        );
        toast.success("Credential created successfully!");
        onSuccess?.(data.id);
      },
      onError: (error) => {
        toast.error(error.message);
      },
    })
  );

  const updateCredential = useMutation(
    trpc.credentials.update.mutationOptions({
      onSuccess: async (data) => {
        await queryClient.invalidateQueries(
          trpc.credentials.getMany.queryOptions({})
        );
        toast.success("Credential updated successfully!");
        if (initialValues?.id) {
          await queryClient.invalidateQueries(
            trpc.credentials.getOne.queryOptions({ id: initialValues.id })
          );
        }
        onSuccess?.();
      },
      onError: (error) => {
        toast.error(error.message);
      },
    })
  );

  // Parse metadata if it exists
  const parsedMetadata = initialValues?.metadata
    ? typeof initialValues.metadata === "string"
      ? JSON.parse(initialValues.metadata)
      : initialValues.metadata
    : {};

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: initialValues?.name ?? "",
      type: initialValues?.type ?? CredentialType.OPENAI,
      value: "",
      baseUrl: parsedMetadata?.baseUrl ?? "",
      model: parsedMetadata?.model ?? "",
    },
  });

  const isEdit = !!initialValues?.id;
  const isPending = createCredential.isPending || updateCredential.isPending;

  const onSubmit = (values: FormValues) => {
    const selectedType = form.getValues("type");

    // Validation for create mode
    if (!isEdit) {
      if (selectedType !== CredentialType.OLLAMA && !values.value) {
        toast.error("API key is required");
        return;
      }
    }

    // Build payload - only include value if provided or it's OLLAMA
    const payload: any = {
      name: values.name,
      type: values.type,
      metadata: {
        baseUrl: values.baseUrl,
        model: values.model,
      },
    };

    // Include value only if it's provided or required
    if (values.value || selectedType === CredentialType.OLLAMA) {
      payload.value = values.value || "not-required-for-ollama";
    }

    if (isEdit && initialValues?.id) {
      updateCredential.mutate({
        ...payload,
        id: initialValues.id,
      });
      return;
    }

    createCredential.mutate(payload);
  };

  const selectedType = form.watch("type");
  const typeConfig = CredentialTypeConfig[selectedType];
  const isOllama = selectedType === CredentialType.OLLAMA;

  return (
    <Form {...form}>
      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          name="name"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input
                  placeholder="E.g. My OpenAI Key"
                  {...field}
                  disabled={isPending}
                  autoFocus={false}
                />
              </FormControl>
              <FormDescription>
                A friendly name to identify this credential
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {!isEdit && (
          <FormField
            name="type"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Provider</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  disabled={isPending}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a provider" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.entries(CredentialTypeConfig).map(
                      ([key, config]) => (
                        <SelectItem key={key} value={key}>
                          {config.label}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {!isEdit && !isOllama && (
          <FormField
            name="value"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>API Key</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      type={showValue ? "text" : "password"}
                      placeholder={typeConfig?.placeholder || "Enter API key"}
                      {...field}
                      value={field.value ?? ""}
                      disabled={isPending}
                      className="pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full"
                      onClick={() => setShowValue(!showValue)}
                      disabled={isPending}
                    >
                      {showValue ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {typeConfig?.requiresBaseUrl && (
          <FormField
            name="baseUrl"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Base URL</FormLabel>
                <FormControl>
                  <Input
                    placeholder={
                      typeConfig.defaultBaseUrl || "https://api.example.com"
                    }
                    {...field}
                    value={field.value ?? ""}
                    disabled={isPending}
                  />
                </FormControl>
                <FormDescription>
                  {selectedType === CredentialType.OLLAMA
                    ? "URL where Ollama is running (default: http://localhost:11434)"
                    : "The base URL for the API endpoint"}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <FormField
          name="model"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Default Model (Optional)</FormLabel>
              <FormControl>
                <Input
                  placeholder="gpt-4, claude-3-opus, llama2, etc."
                  {...field}
                  value={field.value ?? ""}
                  disabled={isPending}
                />
              </FormControl>
              <FormDescription>
                Default model to use with this credential
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-between gap-x-2">
          {onCancel && (
            <Button
              variant="outline"
              disabled={isPending}
              type="button"
              onClick={() => onCancel()}
            >
              Cancel
            </Button>
          )}
          <Button disabled={isPending} type="submit">
            {isEdit ? "Update" : "Create"}
          </Button>
        </div>
      </form>
    </Form>
  );
};
