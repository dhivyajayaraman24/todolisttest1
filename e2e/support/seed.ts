import { readFileSync } from "node:fs";
import path from "node:path";

type SeedRequest = {
  id: string;
  method: string;
  path?: string;
  assetFromEntryPoint?: {
    requestId: string;
    attribute: string;
    pathPrefix: string;
  };
};

type SeedFile = {
  requests: SeedRequest[];
  scenarios: Record<string, string[]>;
};

const seedPath = path.resolve(
  __dirname,
  "../fixtures/feat-000-application-foundation.seed.json"
);

export function loadFoundationSeed(): SeedFile {
  return JSON.parse(readFileSync(seedPath, "utf-8")) as SeedFile;
}

export function scenarioRequests(facId: string): SeedRequest[] {
  const seed = loadFoundationSeed();
  const ids = seed.scenarios[facId] ?? [];
  return ids.map((id) => {
    const request = seed.requests.find((candidate) => candidate.id === id);
    if (!request) {
      throw new Error(`Seed request not found: ${id}`);
    }
    return request;
  });
}

export function requestById(facId: string, id: string): SeedRequest {
  const request = scenarioRequests(facId).find((candidate) => candidate.id === id);
  if (!request) {
    throw new Error(`Seed request ${id} is not linked to ${facId}`);
  }
  return request;
}

export function firstReferencedAssetPath(html: string, pathPrefix: string): string {
  const references = Array.from(
    html.matchAll(/\b(?:href|src)=["']([^"']+)["']/g),
    (match) => match[1]
  );
  const assetPath = references.find((reference) => reference.startsWith(pathPrefix));
  if (!assetPath) {
    throw new Error(`No asset reference starting with ${pathPrefix} found`);
  }
  return assetPath;
}

export function expectedMediaType(assetPath: string): RegExp {
  if (assetPath.endsWith(".js")) {
    return /(?:application|text)\/javascript|text\/ecmascript/;
  }
  if (assetPath.endsWith(".css")) {
    return /text\/css/;
  }
  if (assetPath.endsWith(".svg")) {
    return /image\/svg\+xml/;
  }
  if (/\.(png|jpg|jpeg|gif|webp|ico)$/.test(assetPath)) {
    return /image\//;
  }
  return /.+/;
}
