import { requireIdentity } from "../../cursor/identity";

export const NO_STORE_HEADERS = {
  "cache-control": "private, no-store",
};

export function ownerScope(identity: {
  sub: string;
  stage: "production" | "preview";
}): string {
  return identity.stage === "preview" ? `preview:${identity.sub}` : identity.sub;
}

export async function requirePerson(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) {
    identity.headers.set("cache-control", "private, no-store");
    return identity;
  }
  if (identity.kind !== "person") {
    return Response.json(
      { error: "forbidden" },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }
  return identity;
}

function collectCandidateHosts(request: Request): Set<string> {
  const hosts = new Set<string>();
  const addHostHeader = (raw: string | null) => {
    if (!raw) return;
    for (const part of raw.split(",")) {
      const h = part.trim().toLowerCase();
      if (h) hosts.add(h);
    }
  };

  addHostHeader(request.headers.get("x-forwarded-host"));
  addHostHeader(request.headers.get("x-original-host"));
  addHostHeader(request.headers.get("host"));

  const forwarded = request.headers.get("forwarded");
  if (forwarded) {
    for (const match of forwarded.matchAll(/\bhost=([^;,\s]+)/gi)) {
      const h = match[1].replace(/^"|"$/g, "").trim().toLowerCase();
      if (h) hosts.add(h);
    }
  }

  try {
    const reqHost = new URL(request.url).host.toLowerCase();
    if (reqHost) hosts.add(reqHost);
  } catch {
    // ignore malformed url
  }

  return hosts;
}

export function checkSameOrigin(request: Request): Response | null {
  const secFetchSite = request.headers
    .get("sec-fetch-site")
    ?.trim()
    .toLowerCase();
  if (secFetchSite === "cross-site" || secFetchSite === "same-site") {
    return Response.json(
      { error: "forbidden" },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  const origin = request.headers.get("origin")?.trim();
  if (!origin) {
    return null;
  }

  if (origin.toLowerCase() === "null") {
    return Response.json(
      { error: "forbidden" },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(origin);
    if (
      parsedOrigin.protocol !== "https:" &&
      parsedOrigin.protocol !== "http:"
    ) {
      return Response.json(
        { error: "forbidden" },
        { status: 403, headers: NO_STORE_HEADERS },
      );
    }
  } catch {
    return Response.json(
      { error: "forbidden" },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  // Modern browsers enforce Sec-Fetch-Site (forbidden header, cannot be forged by JS).
  // Behind a reverse proxy (e.g. *.apps.grok.bot -> *.vercel.app), Host and
  // X-Forwarded-Host may reflect the internal deployment host while the browser
  // still guarantees Sec-Fetch-Site: same-origin.
  if (secFetchSite === "same-origin") {
    return null;
  }

  const originHost = parsedOrigin.host.toLowerCase();
  const candidateHosts = collectCandidateHosts(request);
  if (!candidateHosts.has(originHost)) {
    return Response.json(
      { error: "forbidden" },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  return null;
}
