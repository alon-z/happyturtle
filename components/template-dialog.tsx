"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/context";
import { Template } from "@/lib/types";
import { useEffect } from "react";
import { toast } from "sonner";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Cloud, Layers, Wrench, FileText, GitBranch } from "lucide-react";
import { extractUniqueTags } from "@/lib/utils/tags";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormInput,
  FormTextarea,
  FormTagInput,
  FormCheckboxList,
} from "@/components/forms";

const templateSchema = z
  .object({
    name: z.string().trim().min(1, "Template name is required"),
    description: z.string().trim(),
    tags: z.array(z.string()),
    serviceIds: z.array(z.string()),
    techStackIds: z.array(z.string()),
    toolIds: z.array(z.string()),
    promptIds: z.array(z.string()),
    workflowIds: z.array(z.string()),
  })
  .refine(
    (data) => {
      const totalItems =
        data.serviceIds.length +
        data.techStackIds.length +
        data.toolIds.length +
        data.promptIds.length +
        data.workflowIds.length;
      return totalItems > 0;
    },
    {
      message: "Please select at least one item for the template",
      path: ["serviceIds"],
    }
  );

type TemplateFormData = z.infer<typeof templateSchema>;

interface TemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template?: Template | null;
}

export function TemplateDialog({
  open,
  onOpenChange,
  template,
}: TemplateDialogProps) {
  const { data, addTemplate, updateTemplate } = useApp();

  const existingTags = extractUniqueTags(data.templates);

  const form = useForm<TemplateFormData>({
    resolver: zodResolver(templateSchema),
    defaultValues: {
      name: "",
      description: "",
      tags: [],
      serviceIds: [],
      techStackIds: [],
      toolIds: [],
      promptIds: [],
      workflowIds: [],
    },
  });

  // Reset form when dialog opens
  useEffect(() => {
    if (open) {
      if (template) {
        form.reset({
          name: template.name,
          description: template.description || "",
          tags: template.tags || [],
          serviceIds: template.serviceIds || [],
          techStackIds: template.techStackIds || [],
          toolIds: template.toolIds || [],
          promptIds: template.promptIds || [],
          workflowIds: template.workflowIds || [],
        });
      } else {
        form.reset({
          name: "",
          description: "",
          tags: [],
          serviceIds: [],
          techStackIds: [],
          toolIds: [],
          promptIds: [],
          workflowIds: [],
        });
      }
    }
  }, [open, template, form]);

  const onSubmit = (formData: TemplateFormData) => {
    if (template) {
      updateTemplate({
        ...template,
        name: formData.name,
        description: formData.description || undefined,
        tags: formData.tags,
        serviceIds: formData.serviceIds,
        techStackIds: formData.techStackIds,
        toolIds: formData.toolIds,
        promptIds: formData.promptIds,
        workflowIds: formData.workflowIds,
      });
      toast.success("Template updated successfully");
    } else {
      addTemplate({
        name: formData.name,
        description: formData.description || undefined,
        tags: formData.tags,
        serviceIds: formData.serviceIds,
        techStackIds: formData.techStackIds,
        toolIds: formData.toolIds,
        promptIds: formData.promptIds,
        workflowIds: formData.workflowIds,
      });
      toast.success("Template added successfully");
    }

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>
            {template ? "Edit Template" : "Add New Template"}
          </DialogTitle>
          <DialogDescription>
            {template
              ? "Update your template details below."
              : "Create a new template by combining services, tech stack, tools, prompts, and workflows."}
          </DialogDescription>
        </DialogHeader>

        <Form
          form={form}
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col flex-1 overflow-hidden"
        >
          <ScrollArea className="flex-1 overflow-y-auto pr-2">
            <div className="space-y-4 py-4">
              <FormInput
                name="name"
                label="Template Name"
                required
                placeholder="e.g., SaaS Template, Investment Tracker Template"
                autoFocus
              />

              <FormTextarea
                name="description"
                label="Description"
                placeholder="Brief description of this template..."
                rows={2}
              />

              <FormTagInput
                name="tags"
                label="Tags"
                existingTags={existingTags}
                placeholder="e.g., #saas, #finance, #ecommerce"
              />

              <div className="border-t pt-4 space-y-4">
                {data.services.length > 0 && (
                  <FormCheckboxList
                    name="serviceIds"
                    label={
                      <span className="flex items-center gap-2">
                        <Cloud className="h-4 w-4" />
                        Services
                      </span>
                    }
                    options={data.services.map((service) => ({
                      id: service.id,
                      label: service.name,
                    }))}
                    showCount
                  />
                )}

                {data.techStack.length > 0 && (
                  <FormCheckboxList
                    name="techStackIds"
                    label={
                      <span className="flex items-center gap-2">
                        <Layers className="h-4 w-4" />
                        Tech Stack
                      </span>
                    }
                    options={data.techStack.map((tech) => ({
                      id: tech.id,
                      label: tech.name,
                    }))}
                    showCount
                  />
                )}

                {data.tools.length > 0 && (
                  <FormCheckboxList
                    name="toolIds"
                    label={
                      <span className="flex items-center gap-2">
                        <Wrench className="h-4 w-4" />
                        Tools
                      </span>
                    }
                    options={data.tools.map((tool) => ({
                      id: tool.id,
                      label: tool.name,
                    }))}
                    showCount
                  />
                )}

                {data.prompts.length > 0 && (
                  <FormCheckboxList
                    name="promptIds"
                    label={
                      <span className="flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        Prompts
                      </span>
                    }
                    options={data.prompts.map((prompt) => ({
                      id: prompt.id,
                      label: prompt.title,
                    }))}
                    showCount
                  />
                )}

                {data.workflows.length > 0 && (
                  <FormCheckboxList
                    name="workflowIds"
                    label={
                      <span className="flex items-center gap-2">
                        <GitBranch className="h-4 w-4" />
                        Workflows
                      </span>
                    }
                    options={data.workflows.map((workflow) => ({
                      id: workflow.id,
                      label: workflow.name,
                    }))}
                    showCount
                  />
                )}
              </div>
            </div>
          </ScrollArea>

          <DialogFooter className="mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {template ? "Update" : "Add"} Template
            </Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
