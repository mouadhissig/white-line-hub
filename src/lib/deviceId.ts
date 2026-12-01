const KEY = "wlc_community_device_id";

/** Anonymous per-browser id used to limit votes, likes and posts to one per device. */
export function getDeviceId(): string {
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}
