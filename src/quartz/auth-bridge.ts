import { Notice, type App, type ObsidianProtocolData } from "obsidian";
import { t } from "../i18n";
import { describeError } from "../utils/errors";
import {
  DEFAULT_PUBLISH_ORIGIN,
  LEGACY_PUBLISH_ORIGIN,
  ORIGIN_KEY,
  exchangeAuthCode,
  exchangeWebHandoffCode,
  publishingOrigin,
  savedEndpoint,
  type AccountState,
  type Site,
} from "./publish-client";

export interface PublishAuthEvent {
  origin: string;
  state?: AccountState;
  site?: Site;
  slug?: string;
}

type PublishAuthListener = (event: PublishAuthEvent) => void;

const listeners = new Set<PublishAuthListener>();
let expectedAuthOrigin: { origin: string; at: number } | null = null;
const EXPECTED_ORIGIN_TTL_MS = 20 * 60 * 1000;

export function recordAuthStartOrigin(origin: string): void {
  try {
    expectedAuthOrigin = { origin: publishingOrigin(origin), at: Date.now() };
  } catch {
    expectedAuthOrigin = null;
  }
}

export function isTrustedAuthOrigin(app: App, rawOrigin: string): boolean {
  let candidate: string;
  try {
    candidate = publishingOrigin(rawOrigin);
  } catch {
    return false;
  }
  if (candidate === DEFAULT_PUBLISH_ORIGIN || candidate === LEGACY_PUBLISH_ORIGIN) return true;
  try {
    if (candidate === savedEndpoint(app)) return true;
  } catch {
    // ignore invalid stored endpoint
  }
  if (expectedAuthOrigin && Date.now() - expectedAuthOrigin.at <= EXPECTED_ORIGIN_TTL_MS) {
    if (candidate === expectedAuthOrigin.origin) return true;
  }
  return false;
}

export function subscribePublishAuth(listener: PublishAuthListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notifyPublishAuthCompleted(event: PublishAuthEvent): boolean {
  if (!listeners.size) return false;
  for (const listener of [...listeners]) {
    try {
      listener(event);
    } catch {
      // Ignore listener errors so other mounted panels still receive the update.
    }
  }
  return true;
}

export async function handlePublishAuthProtocol(
  app: App,
  params: Partial<ObsidianProtocolData> & Record<string, string | undefined>
): Promise<AccountState | Site | null> {
  const handoff = typeof params?.handoff === "string" ? params.handoff.trim() : "";
  const code = typeof params?.code === "string" ? params.code.trim() : "";
  if (!handoff && !code) {
    new Notice(t("publish.authInvalidCode"));
    return null;
  }
  const rawOrigin = typeof params?.origin === "string" ? params.origin.trim() : "";
  let origin: string;
  if (rawOrigin) {
    if (!isTrustedAuthOrigin(app, rawOrigin)) {
      new Notice(t("publish.authUntrustedOrigin"));
      return null;
    }
    origin = publishingOrigin(rawOrigin);
  } else {
    origin = savedEndpoint(app);
  }
  try {
    if (handoff) {
      const result = await exchangeWebHandoffCode(app, origin, handoff);
      app.saveLocalStorage?.(ORIGIN_KEY, origin);
      if (result.mode === "account") {
        notifyPublishAuthCompleted({ origin, state: result.state, slug: result.slug });
        new Notice(
          result.slug
            ? t("publish.connectedSiteNotice", { slug: result.slug })
            : t("publish.authSignedInNotice", { name: result.state.account.displayName })
        );
        return result.state;
      }
      notifyPublishAuthCompleted({ origin, site: result.site, slug: result.slug });
      new Notice(t("publish.connectedSiteNotice", { slug: result.slug }));
      return result.site;
    }

    const state = await exchangeAuthCode(app, origin, code);
    app.saveLocalStorage?.(ORIGIN_KEY, origin);
    notifyPublishAuthCompleted({ origin, state });
    new Notice(t("publish.authSignedInNotice", { name: state.account.displayName }));
    return state;
  } catch (error) {
    new Notice(describeError(error));
    return null;
  }
}
