import { z } from "zod";

export const ListJiraEpicsForProjectSchema = z.object({
  projectId: z.string(),
  jiraProjectKey: z.string().min(1),
});

export type ListJiraEpicsForProjectInput = z.infer<
  typeof ListJiraEpicsForProjectSchema
>;
