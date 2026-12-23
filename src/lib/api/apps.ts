import { http } from "@/lib/http/client";

export interface WorkflowApp {
  id: string;
  name: string;
  description: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAppPayload {
  name: string;
  description?: string;
}

export interface UpdateAppPayload {
  name?: string;
  description?: string | null;
}

export const appsApi = {
  list() {
    return http.get<WorkflowApp[]>("/apps");
  },
  create(payload: CreateAppPayload) {
    return http.post<WorkflowApp>("/apps", payload);
  },
  update(id: string, payload: UpdateAppPayload) {
    return http.patch<WorkflowApp>(`/apps/${id}`, payload);
  },
  remove(id: string) {
    return http.delete<{ id: string }>(`/apps/${id}`);
  },
};
