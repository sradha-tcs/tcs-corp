/// <reference types="@fastly/js-compute" />

import { ConfigStore } from "fastly:config-store";
import { env } from "fastly:env";
import { weatherHandler } from "./weather.js";
import { pageHandler, siteOrigin } from "./page.js";

// Origins allowed to call this edge function from the browser (CORS):
// - the local site preview (aem up),
// - the site's preview and live pages (https://<branch>--tcs-corp--sradha-tcs.aem.page / .aem.live),
// - the origins in the config store value ALLOWED_ORIGINS (comma-separated), e.g. the AEM author
//   for Universal Editor or the production domain (fastly.toml locally, edgeFunctions.yaml deployed).
// Run locally (`aio aem edge-functions serve`), any origin may call it: the site preview you
// test with isn't always http://localhost:3000 (e.g. a preview opened from another host).
const DEFAULT_ORIGINS = ["http://localhost:3000"];
const SITE_ORIGIN = /^https:\/\/[a-z0-9-]+--tcs-corp--sradha-tcs\.aem\.(page|live)$/;

function isLocal() {
  try {
    return env("FASTLY_HOSTNAME") === "localhost";
  } catch (e) {
    return false;
  }
}

function configuredOrigins() {
  try {
    const value = new ConfigStore("config_default").get("ALLOWED_ORIGINS") || "";
    return value.split(",").map((origin) => origin.trim()).filter(Boolean);
  } catch (e) {
    return [];
  }
}

/** the CORS headers for the request's origin (none when the origin isn't allowed) */
function corsHeaders(request) {
  const origin = request.headers.get("Origin") || "";
  const allowed = origin && (isLocal() || DEFAULT_ORIGINS.includes(origin)
    || SITE_ORIGIN.test(origin) || configuredOrigins().includes(origin));
  return {
    ...(allowed ? { "Access-Control-Allow-Origin": origin } : {}),
    // a page on a public address calling this server on your machine (Chrome's private network
    // preflight)
    ...(allowed && isLocal() ? { "Access-Control-Allow-Private-Network": "true" } : {}),
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    // the answer depends on the Origin header (CDN cache)
    Vary: "Origin",
  };
}

async function handleRequest(event) {
  const { request } = event;
  const url = new URL(request.url);
  const cors = corsHeaders(request);

  // 1. Handle CORS preflight
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: cors,
    });
  }

  // 2. Weather data for the Edge Function Weather API block (src/weather.js)
  if (request.method === "GET" && url.pathname === "/weather") {
    return weatherHandler(request, event.client, cors);
  }

  // 3. Pages of the site, with the weather written into the HTML for crawlers (src/page.js):
  //    only when SITE_ORIGIN is set; GET / stays the health check
  const site = siteOrigin();
  if (site && request.method === "GET" && url.pathname !== "/") {
    return pageHandler(request, site);
  }

  // 4. Handle form submission POST
  if (request.method === "POST" && url.pathname === "/") {
    try {
      const payload = await request.json();

      // Extract the form title and individual fields from payload.data
      const formTitle = payload.formTitle || "";
      const {
        "first-name": firstName,
        "last-name": lastName,
        emial: emailTypo,
        email: emailClean,
        "drop-down": dropdown,
        "text-box": message,
        checkbox1: consent,
      } = payload.data || {};

      const email = emailClean || emailTypo || "";

      console.log("Received form payload:", JSON.stringify(payload, null, 2));
      console.log("Extracted fields:", {
        formTitle,
        firstName,
        lastName,
        email,
        dropdown,
        message,
        consent,
      });

      // TODO: Forward to your real backend / webhook / email service here
      // Example:
      // await fetch('https://your-backend.com/api/submit', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(payload),
      // });

      return new Response(
        JSON.stringify({
          ok: true,
          received: payload,
          extracted: {
            formTitle,
            firstName,
            lastName,
            email,
            dropdown,
            message,
            consent,
          },
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            ...cors,
          },
        },
      );
    } catch (err) {
      console.error("Error parsing form payload:", err);
      return new Response(
        JSON.stringify({ ok: false, error: "Invalid JSON payload" }),
        {
          status: 400,
          headers: {
            "Content-Type": "application/json",
            ...cors,
          },
        },
      );
    }
  }

  // 5. Health check for GET /
  return new Response(
    JSON.stringify({ status: "Edge function running" }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...cors,
      },
    },
  );
}

addEventListener("fetch", (event) => {
  event.respondWith(handleRequest(event));
});
