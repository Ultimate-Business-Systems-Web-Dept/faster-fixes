"use client";

import { useTRPC } from "@/lib/trpc/trpc-client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { toast } from "sonner";

type DefaultEpicSelectorProps = {
  projectId: string;
  jiraProjectKey: string;
  epicKey: string | null;
  epicSummary: string | null;
};

export function DefaultEpicSelector({
  projectId,
  jiraProjectKey,
  epicKey,
  epicSummary,
}: DefaultEpicSelectorProps) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const epics = useQuery(
    trpc.authenticated.projects.jira.listEpics.queryOptions({
      projectId,
      jiraProjectKey,
    }),
  );
  const update = useMutation(
    trpc.authenticated.projects.jira.updateLink.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: trpc.authenticated.projects.jira.getLink.queryKey({ projectId }),
        });
        toast.success("Default Jira Epic updated.");
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  if (epics.isLoading) return <Skeleton className="h-9 w-full" />;
  if (epics.isError) {
    return <p className="text-sm text-destructive">Could not load Jira Epics.</p>;
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium" htmlFor="default-jira-epic">
        Default Epic
      </label>
      <Select
        value={epicKey ?? "none"}
        disabled={update.isPending}
        onValueChange={(value) => {
          const epic = epics.data?.find((item) => item.key === value);
          update.mutate({
            projectId,
            jiraEpicKey: epic?.key ?? null,
            jiraEpicSummary: epic?.summary ?? null,
          });
        }}
      >
        <SelectTrigger id="default-jira-epic">
          <SelectValue placeholder="No default Epic" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">No default Epic</SelectItem>
          {epics.data?.map((epic) => (
            <SelectItem key={epic.key} value={epic.key}>
              {epic.key} · {epic.summary}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {epicKey && epicSummary && (
        <p className="text-xs text-muted-foreground">
          New feedback creates tasks in {epicKey} · {epicSummary}.
        </p>
      )}
    </div>
  );
}
