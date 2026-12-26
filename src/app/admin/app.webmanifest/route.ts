/** Иконка админки на экране телефона открывает сразу админку, а не магазин */
export function GET() {
  return Response.json(
    {
      name: "Aimiko — товары",
      short_name: "Aimiko товары",
      start_url: "/admin",
      scope: "/admin",
      display: "standalone",
      background_color: "#0d0d0d",
      theme_color: "#0d0d0d",
      icons: [
        { src: "/admin-icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/admin-icon-512.png", sizes: "512x512", type: "image/png" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
}
