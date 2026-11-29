import type { ApplicationStatus, EmailsResponse, UpdateStatusResponse, } from "./type";

const API_URL = (import.meta as ImportMeta & { env: { VITE_API_URL?: string } }).env
    .VITE_API_URL || "http://localhost:3000";

export const getEmails = async (): Promise<EmailsResponse> => {
  const response = await fetch(`${API_URL}/api/emails`);

  if (!response.ok) {
    throw new Error("Could not load placement records.");
  }

  return response.json() as Promise<EmailsResponse>;
};

export const updateEmailStatus = async (
  id: number,
  status: ApplicationStatus
): Promise<UpdateStatusResponse> => {
  const response = await fetch(`${API_URL}/api/emails/${id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));

    throw new Error(
      data.error ||
      data.message ||
      "Could not update status."
    );
  }

  return response.json() as Promise<UpdateStatusResponse>;
};

export { API_URL };