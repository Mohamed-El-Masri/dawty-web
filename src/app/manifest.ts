import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DAWTY — Invite. Connect. Celebrate.",
    short_name: "DAWTY",
    description: "Modern interactive digital invitations for weddings, birthdays, graduations, corporate events, and more.",
    start_url: "/",
    display: "standalone",
    background_color: "#070b14",
    theme_color: "#d4af37",
    icons: [
      {
        src: "/favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
