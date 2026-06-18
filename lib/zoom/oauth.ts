import { createAdminClient } from "@/lib/supabase/admin";
import type { IntegrationRow } from "@/lib/types";

const TOKEN_URL = "https://zoom.us/oauth/token";
const API = "https://api.zoom.us/v2";

interface ZoomTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

function basicAuthHeader(): string {
  const creds = `${process.env.ZOOM_CLIENT_ID}:${process.env.ZOOM_CLIENT_SECRET}`;
  return "Basic " + Buffer.from(creds).toString("base64");
}

export async function exchangeZoomCode(
  code: string,
  redirectUri: string,
): Promise<ZoomTokenResponse> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
  });
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: basicAuthHeader(),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });
  if (!res.ok) throw new Error(`Zoom token exchange failed (${res.status})`);
  return res.json();
}

async function refreshZoomToken(refreshToken: string): Promise<ZoomTokenResponse> {
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
  });
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: basicAuthHeader(),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });
  if (!res.ok) throw new Error(`Zoom token refresh failed (${res.status})`);
  return res.json();
}

/** Get a valid Zoom access token for a user, refreshing + persisting if needed. */
export async function getValidZoomToken(userId: string): Promise<string> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("integrations")
    .select("*")
    .eq("user_id", userId)
    .eq("provider", "zoom")
    .single<IntegrationRow>();

  if (error || !data) throw new Error("Zoom not connected for this user");

  const expiresAt = data.expires_at ? new Date(data.expires_at).getTime() : 0;
  if (expiresAt - Date.now() > 60_000) return data.access_token;

  if (!data.refresh_token) throw new Error("No Zoom refresh token on file");
  const refreshed = await refreshZoomToken(data.refresh_token);

  await admin
    .from("integrations")
    .update({
      access_token: refreshed.access_token,
      refresh_token: refreshed.refresh_token,
      expires_at: new Date(Date.now() + refreshed.expires_in * 1000).toISOString(),
    })
    .eq("id", data.id);

  return refreshed.access_token;
}

export interface ZoomRecordingFile {
  download_url: string;
  file_type: string;
  file_size: number;
}

/**
 * Fetch the audio recording for a Zoom meeting. Prefers the audio-only (M4A)
 * file to keep transcription cheap. The download URL must be accessed with the
 * access token appended (`?access_token=`) per Zoom's cloud-recording API.
 */
export async function getZoomAudioDownloadUrl(
  userId: string,
  meetingUuid: string,
): Promise<{ url: string; size: number } | null> {
  const token = await getValidZoomToken(userId);
  // Double URL-encode the UUID per Zoom docs when it contains / or //.
  const encoded = encodeURIComponent(encodeURIComponent(meetingUuid));
  const res = await fetch(`${API}/meetings/${encoded}/recordings`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Zoom recordings fetch failed (${res.status})`);

  const json = (await res.json()) as { recording_files?: ZoomRecordingFile[] };
  const files = json.recording_files ?? [];
  const audio =
    files.find((f) => f.file_type === "M4A") ??
    files.find((f) => f.file_type === "MP4");
  if (!audio) return null;

  return {
    url: `${audio.download_url}?access_token=${token}`,
    size: audio.file_size,
  };
}
