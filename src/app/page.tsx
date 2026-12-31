import { PlanItem } from "@/types";
import { getApiBaseUrl } from "@/lib/api";
import { HomeClient } from "@/components/ui/HomeClient";

async function getPlans(): Promise<PlanItem[]> {
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/v1/catalog/plans`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const plans = await getPlans();
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "DAWTY";
  return <HomeClient plans={plans} appName={appName} />;
}
