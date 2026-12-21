/**
 * AGENTRON 2K26 — Hackathon Team Submissions Backend (Google Apps Script)
 * Version: 2.0.0
 *
 * Google Drive Parent Folder ID: 15xrVNPF9Vr9qDilKtKcsfdqGT8D9Q82x
 * Keep the Google Drive parent folder PRIVATE — Apps Script accesses it
 * using the deployer's Google account ("Execute as: Me").
 *
 * EXACT DEPLOYMENT STEPS:
 * 1. Open https://script.google.com/ and open the Apps Script project for your Web App.
 * 2. Replace ALL code in Code.gs with this file, then click Save (Ctrl+S).
 * 3. Select `testDriveAccess` in the function dropdown and click Run.
 *    - Approve the Google Drive authorization prompt when asked.
 *    - Confirm the Execution log shows your folder name (e.g. "Hackathon Submissions").
 * 4. Click Deploy -> New deployment (recommended if your old /exec URL returns 401)
 *    OR Deploy -> Manage deployments -> Edit (pencil) -> Version: "New version".
 *    - Select type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone   (NOT "Only myself" and NOT "Anyone with Google account")
 *    Note: If "Anyone" is missing or disabled, your Google Workspace / college account
 *    admin blocks anonymous Web Apps — deploy this script from a personal @gmail.com
 *    account that has Editor access to the parent Drive folder.
 * 5. Click Deploy and copy the resulting /exec Web App URL.
 * 6. Open that /exec URL in an Incognito browser tab:
 *    - If it works: you immediately see JSON {"ok":true,"service":"AGENTRON..."}.
 *    - If it asks you to sign in or says "Sorry, unable to open the file":
 *      the deployment is STILL NOT publicly accessible.
 * 7. If the /exec URL changed, update VITE_APPS_SCRIPT_URL in .env or
 *    appsScriptUrl in src/data/submissionConfig.ts.
 */

var PARENT_FOLDER_ID = '15xrVNPF9Vr9qDilKtKcsfdqGT8D9Q82x';
var MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
var GITHUB_TEXT_FILE_NAME = 'GitHub_Repository.txt';
var RESERVED_GITHUB_OWNERS = {
  features: true,
  topics: true,
  trending: true,
  explore: true,
  marketplace: true,
  settings: true,
  notifications: true,
  login: true,
  signup: true,
  orgs: true,
  pricing: true,
  about: true,
};

/**
 * Manual helper to run in the Apps Script editor BEFORE deploying.
 * Triggers OAuth consent and verifies access to the private parent folder.
 */
function testDriveAccess() {
  var folder = DriveApp.getFolderById(PARENT_FOLDER_ID);
  var info = {
    ok: true,
    folderName: folder.getName(),
    folderId: folder.getId(),
    existingSubfolders: countActiveFolders(folder),
  };
  console.info('Drive access verified:', JSON.stringify(info));
  return info;
}

/**
 * Health-check endpoint (GET).
 * Open the /exec URL in an Incognito browser to verify public access.
 * Intentionally avoids exposing folder IDs or existing team data.
 */
function doGet() {
  return jsonResponse({
    ok: true,
    service: 'AGENTRON Hackathon Submissions API',
    version: '2.0.0',
    status: 'ready',
    maxFileSizeBytes: MAX_FILE_SIZE_BYTES,
    allowedExtensions: ['.ppt', '.pptx'],
    timestamp: new Date().toISOString(),
  });
}

/**
 * Handles hackathon team project submissions (POST).
 * Accepts JSON with Content-Type: text/plain;charset=utf-8 (CORS simple request,
 * no OPTIONS preflight) or standard FormData / x-www-form-urlencoded parameters.
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  var lockAcquired = false;
  var createdFolder = null;

  try {
    // Wait up to 30s so concurrent uploads from ~100 teams never race on duplicate checks
    lockAcquired = lock.tryLock(30000);
    if (!lockAcquired) {
      return jsonResponse({
        ok: false,
        code: 'BUSY',
        error: 'The submission server is busy saving another team submission. Please retry in a few seconds.',
      });
    }

    var payload = parseRequestPayload(e);
    if (!payload) {
      console.error('doPost: failed to parse payload');
      return jsonResponse({
        ok: false,
        code: 'INVALID_REQUEST',
        error: 'Invalid or empty submission payload received by the backend.',
      });
    }

    var rawTeamNumber = String(payload.teamNumber || '').trim();
    var rawTeamName = String(payload.teamName || '').trim();
    var rawGithubUrl = String(payload.githubUrl || '').trim();
    var rawFileName = String(payload.fileName || '').trim();
    var fileBase64 = String(payload.fileData || payload.fileBase64 || '').trim();

    if (!rawTeamNumber || !rawTeamName || !rawGithubUrl || !rawFileName || !fileBase64) {
      return jsonResponse({
        ok: false,
        code: 'MISSING_FIELDS',
        error: 'All fields are required: Team Number, Team Name, PPT file, and GitHub Repository URL.',
      });
    }

    var normalizedTeamNumber = normalizeTeamNumber(rawTeamNumber);
    var sanitizedTeamName = sanitizeTeamName(rawTeamName);

    if (!normalizedTeamNumber || normalizedTeamNumber.length > 20) {
      return jsonResponse({
        ok: false,
        code: 'INVALID_TEAM_NUMBER',
        error: 'Please enter a valid Team Number (letters, numbers, or dashes, up to 20 characters).',
      });
    }

    if (!sanitizedTeamName || sanitizedTeamName.length < 2) {
      return jsonResponse({
        ok: false,
        code: 'INVALID_TEAM_NAME',
        error: 'Please enter a valid Team Name (at least 2 characters).',
      });
    }

    if (rawTeamName.length > 80) {
      return jsonResponse({
        ok: false,
        code: 'INVALID_TEAM_NAME',
        error: 'Team Name must be 80 characters or fewer.',
      });
    }

    var githubValidation = validateAndNormalizeGitHubUrl(rawGithubUrl);
    if (!githubValidation.valid) {
      return jsonResponse({
        ok: false,
        code: 'INVALID_GITHUB_URL',
        error: githubValidation.error,
      });
    }

    var lowerName = rawFileName.toLowerCase();
    var isPptx = lowerName.endsWith('.pptx');
    var isPpt = lowerName.endsWith('.ppt');
    if (!isPptx && !isPpt) {
      return jsonResponse({
        ok: false,
        code: 'INVALID_FILE_TYPE',
        error: 'Only PowerPoint files (.ppt or .pptx) are accepted.',
      });
    }

    // Strip optional data URL prefix (e.g. "data:application/...;base64,")
    var commaIdx = fileBase64.indexOf(',');
    if (commaIdx !== -1 && fileBase64.slice(0, commaIdx).toLowerCase().indexOf('base64') !== -1) {
      fileBase64 = fileBase64.slice(commaIdx + 1);
    }
    fileBase64 = fileBase64.replace(/\s+/g, '');

    var fileBytes;
    try {
      fileBytes = Utilities.base64Decode(fileBase64);
    } catch (decodeErr) {
      console.error('Base64 decode error:', decodeErr);
      return jsonResponse({
        ok: false,
        code: 'INVALID_FILE_ENCODING',
        error: 'Could not decode the uploaded PowerPoint file. Please re-select the file and try again.',
      });
    }

    if (!fileBytes || fileBytes.length === 0) {
      return jsonResponse({
        ok: false,
        code: 'EMPTY_FILE',
        error: 'The uploaded PowerPoint file is empty.',
      });
    }

    if (fileBytes.length > MAX_FILE_SIZE_BYTES) {
      return jsonResponse({
        ok: false,
        code: 'FILE_TOO_LARGE',
        error: 'Uploaded file exceeds the 10 MB size limit (' + (fileBytes.length / (1024 * 1024)).toFixed(2) + ' MB).',
      });
    }

    var parentFolder;
    try {
      parentFolder = DriveApp.getFolderById(PARENT_FOLDER_ID);
    } catch (folderErr) {
      console.error('Parent folder access error:', folderErr);
      return jsonResponse({
        ok: false,
        code: 'FOLDER_ACCESS_ERROR',
        error:
          'Google Apps Script could not access the parent Drive folder. Ensure the deployer account has Editor access and run testDriveAccess() in the Apps Script editor.',
      });
    }

    // Backend duplicate check (authoritative even if frontend localStorage is cleared)
    var duplicateFolder = findExistingTeamFolder(parentFolder, normalizedTeamNumber);
    if (duplicateFolder) {
      console.info('Duplicate blocked for team:', normalizedTeamNumber, duplicateFolder.getName());
      return jsonResponse({
        ok: false,
        code: 'DUPLICATE_TEAM',
        error:
          'Team ' +
          normalizedTeamNumber +
          ' has already submitted (' +
          duplicateFolder.getName() +
          '). Duplicate submissions are not allowed.',
      });
    }

    var folderName = 'Team_' + normalizedTeamNumber + '_' + sanitizedTeamName;
    createdFolder = parentFolder.createFolder(folderName);

    var mimeType = isPptx
      ? 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
      : 'application/vnd.ms-powerpoint';
    var safeFileName = sanitizeFileName(rawFileName);
    var pptBlob = Utilities.newBlob(fileBytes, mimeType, safeFileName);
    var uploadedPpt = createdFolder.createFile(pptBlob);

    var submittedAt = new Date().toISOString();
    createdFolder.createFile(GITHUB_TEXT_FILE_NAME, githubValidation.normalized + '\n', MimeType.PLAIN_TEXT);

    console.info(
      'Submission saved:',
      JSON.stringify({
        teamNumber: normalizedTeamNumber,
        folderName: createdFolder.getName(),
        fileName: uploadedPpt.getName(),
        bytes: fileBytes.length,
        submittedAt: submittedAt,
      })
    );

    return jsonResponse({
      ok: true,
      message: 'Project submitted successfully to Google Drive.',
      folderName: createdFolder.getName(),
      folderId: createdFolder.getId(),
      folderUrl: createdFolder.getUrl(),
      fileName: uploadedPpt.getName(),
      fileUrl: uploadedPpt.getUrl(),
      githubFileName: GITHUB_TEXT_FILE_NAME,
      submittedAt: submittedAt,
    });
  } catch (err) {
    // Roll back partial empty folder so the team can cleanly retry without hitting DUPLICATE_TEAM
    if (createdFolder) {
      try {
        createdFolder.setTrashed(true);
        console.info('Rolled back partial folder:', createdFolder.getName());
      } catch (rollbackErr) {
        console.error('Failed to roll back partial folder:', rollbackErr);
      }
    }

    var message = err && err.message ? err.message : 'Unexpected server error while saving submission.';
    console.error('doPost server error:', message);
    return jsonResponse({
      ok: false,
      code: 'SERVER_ERROR',
      error: message,
    });
  } finally {
    if (lockAcquired) {
      lock.releaseLock();
    }
  }
}

function parseRequestPayload(e) {
  if (!e) return null;

  if (e.postData && e.postData.contents) {
    try {
      var parsed = JSON.parse(e.postData.contents);
      if (parsed && typeof parsed === 'object') {
        return parsed;
      }
    } catch (parseErr) {
      console.error('JSON parse failed; falling back to e.parameter:', parseErr);
    }
  }

  if (e.parameter && Object.keys(e.parameter).length > 0) {
    return e.parameter;
  }

  return null;
}

function normalizeTeamNumber(raw) {
  var cleaned = String(raw || '')
    .trim()
    .replace(/^team[\s_-]*/i, '')
    .replace(/\s+/g, '-')
    .replace(/[^A-Za-z0-9_-]/g, '')
    .replace(/^-+|-+$/g, '')
    .replace(/^_+|_+$/g, '');

  if (!cleaned) return '';

  if (/^\d+$/.test(cleaned)) {
    while (cleaned.length < 3) {
      cleaned = '0' + cleaned;
    }
    return cleaned;
  }
  return cleaned.toUpperCase();
}

function sanitizeTeamName(raw) {
  return String(raw || '')
    .trim()
    .replace(/[^A-Za-z0-9\s_-]/g, '')
    .replace(/[\s_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function sanitizeFileName(raw) {
  var trimmed = String(raw || '').trim();
  var lastDot = trimmed.lastIndexOf('.');
  if (lastDot === -1) return trimmed.replace(/[^A-Za-z0-9._-]/g, '_');

  var ext = trimmed.slice(lastDot).toLowerCase();
  var base = trimmed
    .slice(0, lastDot)
    .replace(/[^A-Za-z0-9._\s-]/g, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');

  return (base || 'Presentation') + ext;
}

function validateAndNormalizeGitHubUrl(raw) {
  var trimmed = String(raw || '').trim();
  if (!trimmed) {
    return { valid: false, error: 'GitHub repository URL is required.', normalized: '' };
  }

  var match = trimmed.match(/^https?:\/\/(?:www\.)?github\.com\/([^\/\s?#]+)\/([^\/\s?#]+)(\/[^\s?#]*)?/i);
  if (!match) {
    return {
      valid: false,
      error: 'Enter a valid GitHub repository URL (e.g., https://github.com/owner/repo).',
      normalized: '',
    };
  }

  var owner = match[1];
  var repo = match[2].replace(/\.git$/i, '');
  var rest = match[3] || '';

  if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(owner)) {
    return { valid: false, error: 'GitHub owner/username contains invalid characters.', normalized: '' };
  }
  if (!/^[A-Za-z0-9._-]+$/.test(repo) || repo === '.' || repo === '..') {
    return { valid: false, error: 'GitHub repository name contains invalid characters.', normalized: '' };
  }
  if (RESERVED_GITHUB_OWNERS[owner.toLowerCase()]) {
    return { valid: false, error: 'Please provide a GitHub repository URL, not a GitHub site page.', normalized: '' };
  }

  return {
    valid: true,
    error: null,
    normalized: 'https://github.com/' + owner + '/' + repo + rest,
  };
}

function findExistingTeamFolder(parentFolder, normalizedTeamNumber) {
  var prefix = ('Team_' + normalizedTeamNumber + '_').toLowerCase();
  var exact = ('Team_' + normalizedTeamNumber).toLowerCase();
  var folders = parentFolder.getFolders();

  while (folders.hasNext()) {
    var folder = folders.next();
    if (folder.isTrashed()) continue;
    var nameLower = folder.getName().toLowerCase();
    if (nameLower === exact || nameLower.indexOf(prefix) === 0) {
      return folder;
    }
  }
  return null;
}

function countActiveFolders(parentFolder) {
  var count = 0;
  var folders = parentFolder.getFolders();
  while (folders.hasNext()) {
    if (!folders.next().isTrashed()) count++;
  }
  return count;
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
