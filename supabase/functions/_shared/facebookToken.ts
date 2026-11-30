// Turns a user access token into the Page access token Facebook requires for posts.
let cached: { token: string; source: string; at: number } | null = null;

export async function getPageToken(userOrPageToken: string, pageId: string): Promise<string> {
  if (cached && cached.source === userOrPageToken && Date.now() - cached.at < 30 * 60 * 1000) {
    return cached.token;
  }
  try {
    const res = await fetch(
      `https://graph.facebook.com/v18.0/${pageId}?fields=access_token&access_token=${userOrPageToken}`,
    );
    if (res.ok) {
      const data = await res.json();
      if (data.access_token) {
        cached = { token: data.access_token, source: userOrPageToken, at: Date.now() };
        return data.access_token;
      }
    } else {
      console.error("Page token exchange failed: " + res.status + " " + (await res.text()).slice(0, 300));
    }
  } catch (e) {
    console.error("Page token exchange error", e);
  }
  return userOrPageToken;
}
