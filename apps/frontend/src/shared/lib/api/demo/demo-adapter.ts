import { AxiosError, AxiosHeaders, type AxiosAdapter, type AxiosResponse } from "axios";
import { DemoBackend } from "@/src/shared/lib/api/demo/demo-backend";

const LATENCY_MS = 60;

let backend: DemoBackend | null = null;

function getBackend() {
  backend ??= new DemoBackend(typeof window === "undefined" ? null : window.sessionStorage, Date.now, true);
  return backend;
}

export function resetDemo() {
  getBackend().reset();
}

/** Axios adapter that answers from the in-browser backend: no request leaves the page. */
export const demoAdapter: AxiosAdapter = async (config) => {
  await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
  const headers = AxiosHeaders.from(config.headers);
  const { status, body } = getBackend().handle({
    method: config.method ?? "get",
    path: config.url ?? "/",
    params: config.params,
    body: typeof config.data === "string" ? JSON.parse(config.data) : config.data,
    idempotencyKey: headers.get("Idempotency-Key")?.toString(),
  });
  const response: AxiosResponse = { data: body, status, statusText: String(status), headers: {}, config };
  if (status >= 400) {
    throw new AxiosError(`Request failed with status code ${status}`, undefined, config, null, response);
  }
  return response;
};
