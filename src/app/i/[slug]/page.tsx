import { cache } from "react";
import { Metadata } from "next";
import { PublicInvitation } from "@/types";
import { getApiBaseUrl } from "@/lib/api";
import { parseInvitationConfig } from "@/lib/design-guardrails";
import { PublicInvitationClient } from "@/components/invitation/PublicInvitationClient";

const getPublicInvitation = cache(async (slug: string): Promise<PublicInvitation | null> => {
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/v1/public/invitations/${slug}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
});

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const inv = await getPublicInvitation(params.slug);
  if (!inv) return { title: "DAWTY — Digital Invitation" };

  const cfg = parseInvitationConfig(inv.configJson);
  const isAr = cfg.language !== "en";
  const hostLine = inv.secondaryHostName ? `${inv.primaryHostName} & ${inv.secondaryHostName}` : inv.primaryHostName;
  const fullTitle = `${inv.title} | ${hostLine}`;
  const description = isAr
    ? `يسعدنا دعوتكم لحضور ${inv.title} — ${inv.locationName}`
    : `You are invited to ${inv.title} — ${inv.locationName}`;

  return {
    title: fullTitle,
    description,
    openGraph: {
      title: fullTitle,
      description,
      images: inv.coverImageUrl ? [inv.coverImageUrl] : [],
    },
  };
}

export default async function PublicInvitationPage({ params }: { params: { slug: string } }) {
  const inv = await getPublicInvitation(params.slug);
  return <PublicInvitationClient slug={params.slug} initialData={inv} />;
}
