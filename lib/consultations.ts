import { randomBytes, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

export const consultationStatuses = ["new", "in_progress", "contacted", "closed"] as const;
export type ConsultationStatus = (typeof consultationStatuses)[number];

export type ConsultationRequest = {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  // Kept for requests created by the earlier form version.
  contact: string;
  status: ConsultationStatus;
  createdAt: string;
  consentedAt: string;
};

const dataDirectory = process.env.CONSULTATION_DATA_DIR
  ?? path.join(process.env.LOCALAPPDATA ?? tmpdir(), "dom-po-pravu", "data");
const requestsFile = path.join(dataDirectory, "consultations.json");
let writeQueue: Promise<void> = Promise.resolve();

async function readRequests(): Promise<ConsultationRequest[]> {
  await mkdir(dataDirectory, { recursive: true });
  try {
    await writeFile(requestsFile, "[]", { encoding: "utf8", flag: "wx", mode: 0o600 });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  }

  try {
    const content = await readFile(requestsFile, "utf8");
    const parsed: unknown = JSON.parse(content);
    if (!Array.isArray(parsed)) throw new Error("Consultation data must be an array.");
    return parsed as ConsultationRequest[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function writeRequests(requests: ConsultationRequest[]) {
  await mkdir(dataDirectory, { recursive: true });
  const temporaryFile = `${requestsFile}.${randomBytes(6).toString("hex")}.tmp`;
  await writeFile(temporaryFile, JSON.stringify(requests), { encoding: "utf8", mode: 0o600 });
  await rename(temporaryFile, requestsFile);
}

async function withRequestsLock<T>(operation: (requests: ConsultationRequest[]) => Promise<T>): Promise<T> {
  let release!: () => void;
  const previous = writeQueue;
  writeQueue = new Promise<void>((resolve) => {
    release = resolve;
  });

  await previous;
  try {
    const requests = await readRequests();
    const result = await operation(requests);
    await writeRequests(requests);
    return result;
  } finally {
    release();
  }
}

export async function createConsultationRequest(name: string, email: string, phone: string) {
  return withRequestsLock(async (requests) => {
    const normalizedEmail = email.trim().toLowerCase();
    const duplicate = requests.some((item) => {
      const existingEmail = item.email ?? (item.contact?.includes("@") ? item.contact : "");
      return existingEmail.trim().toLowerCase() === normalizedEmail;
    });
    if (duplicate) return { request: null, duplicate: true as const };

    const request: ConsultationRequest = {
      id: randomUUID(),
      name,
      email: normalizedEmail,
      phone,
      contact: phone || normalizedEmail,
      status: "new",
      createdAt: new Date().toISOString(),
      consentedAt: new Date().toISOString(),
    };
    requests.unshift(request);
    return { request, duplicate: false as const };
  });
}

export async function getConsultationRequests() {
  return readRequests();
}

export async function updateConsultationStatus(id: string, status: ConsultationStatus) {
  return withRequestsLock(async (requests) => {
    const request = requests.find((item) => item.id === id);
    if (!request) return null;
    request.status = status;
    return request;
  });
}

export async function deleteConsultationRequest(id: string) {
  return withRequestsLock(async (requests) => {
    const index = requests.findIndex((request) => request.id === id);
    if (index === -1) return false;
    requests.splice(index, 1);
    return true;
  });
}

