import { listJiraEpics } from "@/app/_domains/integration/_services/jira/jira-rest-client";
import { getValidJiraAccessToken } from "@/app/_domains/integration/_services/jira/token-access";
import { prisma } from "@workspace/db";
import { getJiraAccess } from "./get-jira-access";
import type { ListJiraEpicsForProjectInput } from "./list-jira-epics-for-project.schema";

export async function listJiraEpicsForProject(
  { projectId, jiraProjectKey, userId }: ListJiraEpicsForProjectInput & {
    userId: string;
  },
  db: typeof prisma = prisma,
) {
  const { organizationId, installation } = await getJiraAccess(
    { userId, projectId, requireAdmin: false },
    db,
  );
  const accessToken = await getValidJiraAccessToken(organizationId);
  return listJiraEpics(accessToken, installation.cloudId, jiraProjectKey);
}

export type ListJiraEpicsForProjectOutput = Awaited<
  ReturnType<typeof listJiraEpicsForProject>
>;
