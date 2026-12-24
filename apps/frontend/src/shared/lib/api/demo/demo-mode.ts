/** Build-time flag: the UI runs against an in-browser backend instead of the NestJS API. */
export const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
