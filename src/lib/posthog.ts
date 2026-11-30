import posthog from "posthog-js";

const posthogKey = import.meta.env.VITE_POSTHOG_KEY;
const posthogHost = import.meta.env.VITE_POSTHOG_HOST;

export const isPostHogEnabled = Boolean(posthogKey && posthogHost);

type PostHogLogAttributes = Record<string, string | number | boolean>;

export const posthogLog = {
  info(message: string, attributes: PostHogLogAttributes) {
    if (isPostHogEnabled) posthog.logger.info(message, attributes);
  },
  warn(message: string, attributes: PostHogLogAttributes) {
    if (isPostHogEnabled) posthog.logger.warn(message, attributes);
  },
};

if (isPostHogEnabled) {
  posthog.init(posthogKey, {
    api_host: posthogHost,
    capture_pageview: "history_change",
    logs: {
      serviceName: "white-line-hub-web",
      environment: import.meta.env.MODE,
    },
    capture_exceptions: {
      capture_unhandled_errors: true,
      capture_unhandled_rejections: true,
      capture_console_errors: false,
    },
    defaults: "2026-08-30",
  });
} else if (import.meta.env.DEV) {
  const missingVariable = posthogKey ? "VITE_POSTHOG_HOST" : "VITE_POSTHOG_KEY";
  console.error(
    `${missingVariable} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missingVariable} is configured`,
  );
}

export default posthog;
