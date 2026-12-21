const DEFAULT_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbwqueT68LoiFs4C0z06E5oMpIWjYd7R98h5uusxyYrlK9q3h-ieP5_9h4BYhhJaWaJ4/exec';

export const SUBMISSION_CONFIG = {
  appsScriptUrl: (import.meta.env.VITE_APPS_SCRIPT_URL?.trim() || DEFAULT_APPS_SCRIPT_URL),
  parentFolderId: '15xrVNPF9Vr9qDilKtKcsfdqGT8D9Q82x',
  maxFileSizeBytes: 10 * 1024 * 1024, // 10 MB
  maxFileSizeLabel: '10 MB',
  allowedExtensions: ['.ppt', '.pptx'] as const,
  githubFileName: 'GitHub_Repository.txt',
  storageKey: 'agentron_submitted_teams_v1',
  requestTimeoutMs: 120000, // 2 minutes for up to 10 MB (~13.3 MB Base64) over campus Wi-Fi
};

export interface SubmittedRecord {
  normalizedTeamNumber: string;
  teamNumber: string;
  teamName: string;
  folderName: string;
  fileName: string;
  fileSize: number;
  githubUrl: string;
  submittedAt: string;
  folderUrl?: string;
  fileUrl?: string;
}

export interface SubmissionApiResponse {
  ok?: boolean;
  success?: boolean;
  code?: string;
  message?: string;
  error?: string;
  folderName?: string;
  folderId?: string;
  folderUrl?: string;
  fileName?: string;
  fileUrl?: string;
  githubFileName?: string;
  submittedAt?: string;
}

export interface EndpointHealthResult {
  ok: boolean;
  status?: number;
  message: string;
  details?: string;
}

/**
 * Normalizes a team number for folder naming and duplicate detection.
 * Pure numeric values are zero-padded to 3 digits (e.g. "1" -> "001").
 */
export function normalizeTeamNumber(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/^team[\s_-]*/i, '')
    .replace(/\s+/g, '-')
    .replace(/[^A-Za-z0-9_-]/g, '')
    .replace(/^-+|-+$/g, '')
    .replace(/^_+|_+$/g, '');

  if (/^\d+$/.test(cleaned)) {
    return cleaned.padStart(3, '0');
  }
  return cleaned.toUpperCase();
}

/**
 * Sanitizes a team name into a Google Drive safe slug using underscores.
 * Example: "Example Team" -> "Example_Team".
 */
export function sanitizeTeamNameForFolder(raw: string): string {
  return raw
    .trim()
    .replace(/[^A-Za-z0-9\s_-]/g, '')
    .replace(/[\s_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

/**
 * Formats the Google Drive folder name: Team_001_Example_Team
 */
export function buildTeamFolderName(teamNumber: string, teamName: string): string {
  const num = normalizeTeamNumber(teamNumber) || '000';
  const name = sanitizeTeamNameForFolder(teamName) || 'Team';
  return `Team_${num}_${name}`;
}

/**
 * Sanitizes an uploaded presentation filename while preserving .ppt / .pptx extension.
 */
export function sanitizeFileName(raw: string): string {
  const trimmed = raw.trim();
  const lastDot = trimmed.lastIndexOf('.');
  if (lastDot === -1) return trimmed.replace(/[^A-Za-z0-9._-]/g, '_');

  const ext = trimmed.slice(lastDot).toLowerCase();
  const base = trimmed
    .slice(0, lastDot)
    .replace(/[^A-Za-z0-9._\s-]/g, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');

  return `${base || 'Presentation'}${ext}`;
}

export function getFileExtension(fileName: string): string {
  const idx = fileName.lastIndexOf('.');
  return idx >= 0 ? fileName.slice(idx).toLowerCase() : '';
}

export function validatePresentationFile(file: File): string | null {
  const ext = getFileExtension(file.name);
  if (!SUBMISSION_CONFIG.allowedExtensions.includes(ext as '.ppt' | '.pptx')) {
    return 'Only PowerPoint files (.ppt or .pptx) are accepted.';
  }
  if (file.size === 0) {
    return 'The selected file is empty. Please choose a valid .ppt or .pptx file.';
  }
  if (file.size > SUBMISSION_CONFIG.maxFileSizeBytes) {
    return `File is too large (${formatFileSize(file.size)}). Maximum allowed size is ${SUBMISSION_CONFIG.maxFileSizeLabel}.`;
  }
  return null;
}

export function validateGitHubUrl(raw: string): { valid: boolean; error: string | null; normalized: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: 'GitHub repository URL is required.', normalized: '' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error: 'Enter a valid URL starting with https://github.com/username/repository.',
      normalized: trimmed,
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      valid: false,
      error: 'GitHub repository URL must start with https://',
      normalized: trimmed,
    };
  }

  const host = parsed.hostname.toLowerCase();
  if (host !== 'github.com' && host !== 'www.github.com') {
    return {
      valid: false,
      error: 'URL must be hosted on github.com (e.g., https://github.com/owner/repo).',
      normalized: trimmed,
    };
  }

  const segments = parsed.pathname.split('/').filter(Boolean);
  if (segments.length < 2) {
    return {
      valid: false,
      error: 'Include both the owner and repository name (e.g., https://github.com/owner/repo).',
      normalized: trimmed,
    };
  }

  const [owner, repoRaw] = segments;
  const repo = repoRaw.replace(/\.git$/i, '');
  const validOwner = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(owner);
  const validRepo = /^[A-Za-z0-9._-]+$/.test(repo) && repo !== '.' && repo !== '..';

  if (!validOwner || !validRepo) {
    return {
      valid: false,
      error: 'Repository owner or name contains invalid characters.',
      normalized: trimmed,
    };
  }

  // Reject reserved non-repo paths at owner level
  const reserved = new Set(['features', 'topics', 'trending', 'explore', 'marketplace', 'settings', 'notifications', 'login', 'signup']);
  if (reserved.has(owner.toLowerCase())) {
    return {
      valid: false,
      error: 'Please enter a valid GitHub repository URL, not a GitHub navigation page.',
      normalized: trimmed,
    };
  }

  const normalized = `https://github.com/${owner}/${repo}${segments.length > 2 ? `/${segments.slice(2).join('/')}` : ''}`;
  return { valid: true, error: null, normalized };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getSubmittedRecords(): Record<string, SubmittedRecord> {
  try {
    const raw = localStorage.getItem(SUBMISSION_CONFIG.storageKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, SubmittedRecord>) : {};
  } catch {
    return {};
  }
}

export function findLocalDuplicate(teamNumber: string): SubmittedRecord | null {
  const key = normalizeTeamNumber(teamNumber).toLowerCase();
  if (!key) return null;
  const records = getSubmittedRecords();
  return records[key] ?? null;
}

export function saveSubmittedRecord(record: SubmittedRecord): void {
  try {
    const records = getSubmittedRecords();
    records[record.normalizedTeamNumber.toLowerCase()] = record;
    localStorage.setItem(SUBMISSION_CONFIG.storageKey, JSON.stringify(records));
  } catch {
    // Ignore storage quota / privacy mode failures
  }
}

/**
 * Reads a File into a raw Base64 string (without data URL prefix),
 * emitting progress percentages from 0 to 100.
 */
export function readFileAsBase64(file: File, onProgress?: (percent: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
      }
    };

    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Could not read the selected PowerPoint file.'));
        return;
      }
      const commaIdx = result.indexOf(',');
      const base64 = commaIdx >= 0 ? result.slice(commaIdx + 1) : result;
      onProgress?.(100);
      resolve(base64);
    };

    reader.onerror = () => {
      reject(new Error('Failed to read the selected file. Please try re-selecting it.'));
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Lightweight GET diagnostic check against the deployed Google Apps Script Web App.
 * Does NOT send any file or team data.
 */
export async function checkSubmissionEndpoint(): Promise<EndpointHealthResult> {
  const url = SUBMISSION_CONFIG.appsScriptUrl;
  console.info('[AGENTRON Submissions] Checking Apps Script health:', url);

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      credentials: 'omit',
      cache: 'no-store',
      signal: controller.signal,
    });

    const text = await response.text();
    const looksLikeHtml = /^\s*<!doctype\s+html|^\s*<html/i.test(text);

    if (response.status === 401 || response.status === 403 || looksLikeHtml) {
      console.error('[AGENTRON Submissions] Health check denied / HTML returned:', {
        status: response.status,
        url: response.url,
        preview: text.slice(0, 180),
      });
      return {
        ok: false,
        status: response.status,
        message: 'Apps Script Web App requires sign-in or returned an HTML page instead of JSON.',
        details: 'Redeploy google-apps-script/Code.gs with "Execute as: Me" and "Who has access: Anyone".',
      };
    }

    let json: { ok?: boolean; success?: boolean; version?: string; status?: string; message?: string };
    try {
      json = JSON.parse(text) as { ok?: boolean; success?: boolean; version?: string; status?: string; message?: string };
    } catch {
      return {
        ok: false,
        status: response.status,
        message: 'Server responded, but not with valid JSON.',
        details: 'Ensure Code.gs includes doGet() returning ContentService JSON.',
      };
    }

    if (response.ok && (json.ok === true || json.success === true)) {
      console.info('[AGENTRON Submissions] Health check OK:', json);
      return {
        ok: true,
        status: response.status,
        message: json.message || `Connected! Apps Script API v${json.version || '1.0'} is live and ready.`,
      };
    }

    return {
      ok: false,
      status: response.status,
      message: `Unexpected health response (HTTP ${response.status}).`,
    };
  } catch (err) {
    console.error('[AGENTRON Submissions] Health check network/CORS error:', err);
    return {
      ok: false,
      message: 'Browser blocked or could not reach the Apps Script URL (CORS / 401 / sign-in redirect).',
      details:
        'Open the /exec URL in an Incognito browser window. If it redirects to Google Sign-In or shows "Sorry, unable to open the file", create a New deployment in Apps Script with "Execute as: Me" and "Who has access: Anyone" (or use a personal @gmail.com account if Workspace blocks public Web Apps).',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
