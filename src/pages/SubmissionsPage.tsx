import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ExternalLink,
  FileText,
  FolderOpen,
  Github,
  Hash,
  Loader2,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
  Trash2,
  UploadCloud,
  Users,
} from 'lucide-react';
import { EVENT_CONFIG } from '../data/eventConfig';
import {
  EndpointHealthResult,
  SUBMISSION_CONFIG,
  SubmissionApiResponse,
  SubmittedRecord,
  buildTeamFolderName,
  checkSubmissionEndpoint,
  findLocalDuplicate,
  formatFileSize,
  getFileExtension,
  normalizeTeamNumber,
  readFileAsBase64,
  sanitizeFileName,
  saveSubmittedRecord,
  validateGitHubUrl,
  validatePresentationFile,
} from '../data/submissionConfig';
import { soundEngine } from '../utils/soundEngine';
import { ComicCameo } from '../components/ComicCameo';
import { CaptainAmerica } from '../characters/CaptainAmerica';

interface SubmissionsPageProps {
  onBackHome: () => void;
}

type SubmitStage = 'idle' | 'encoding' | 'uploading' | 'success' | 'error';

interface FieldErrors {
  teamNumber?: string;
  teamName?: string;
  file?: string;
  githubUrl?: string;
}

export const SubmissionsPage: React.FC<SubmissionsPageProps> = ({ onBackHome }) => {
  const reduceMotion = useReducedMotion();

  const [teamNumber, setTeamNumber] = useState('');
  const [teamName, setTeamName] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [githubUrl, setGithubUrl] = useState('');

  const [touched, setTouched] = useState<{
    teamNumber: boolean;
    teamName: boolean;
    file: boolean;
    githubUrl: boolean;
  }>({ teamNumber: false, teamName: false, file: false, githubUrl: false });

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isDragging, setIsDragging] = useState(false);

  const [stage, setStage] = useState<SubmitStage>('idle');
  const [progress, setProgress] = useState(0);
  const [stageMessage, setStageMessage] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitErrorHint, setSubmitErrorHint] = useState<string | null>(null);
  const [isDuplicateError, setIsDuplicateError] = useState(false);
  const [successRecord, setSuccessRecord] = useState<SubmittedRecord | null>(null);
  const [checkingEndpoint, setCheckingEndpoint] = useState(false);
  const [healthResult, setHealthResult] = useState<EndpointHealthResult | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const isSubmittingRef = useRef(false);
  const uploadTimerRef = useRef<number | null>(null);

  const isBusy = stage === 'encoding' || stage === 'uploading';

  const folderPreview = useMemo(
    () => (teamNumber.trim() || teamName.trim() ? buildTeamFolderName(teamNumber, teamName) : ''),
    [teamNumber, teamName]
  );

  const localDuplicate = useMemo(
    () => (teamNumber.trim() ? findLocalDuplicate(teamNumber) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [teamNumber, successRecord]
  );

  const githubCheck = useMemo(() => validateGitHubUrl(githubUrl), [githubUrl]);

  const clearUploadTimer = useCallback(() => {
    if (uploadTimerRef.current !== null) {
      window.clearInterval(uploadTimerRef.current);
      uploadTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearUploadTimer();
  }, [clearUploadTimer]);

  const validateAll = useCallback((): FieldErrors => {
    const errors: FieldErrors = {};

    const numTrimmed = teamNumber.trim();
    if (!numTrimmed) {
      errors.teamNumber = 'Team number is required.';
    } else if (!normalizeTeamNumber(numTrimmed)) {
      errors.teamNumber = 'Use letters, numbers, or dashes (e.g., 001 or T-01).';
    } else if (findLocalDuplicate(numTrimmed)) {
      const existing = findLocalDuplicate(numTrimmed)!;
      errors.teamNumber = `Team ${existing.normalizedTeamNumber} has already been submitted (${existing.folderName}).`;
    }

    const nameTrimmed = teamName.trim();
    if (!nameTrimmed) {
      errors.teamName = 'Team name is required.';
    } else if (nameTrimmed.length < 2) {
      errors.teamName = 'Team name must be at least 2 characters.';
    } else if (nameTrimmed.length > 80) {
      errors.teamName = 'Team name must be 80 characters or fewer.';
    }

    if (!selectedFile) {
      errors.file = 'Please upload your PowerPoint presentation (.ppt or .pptx).';
    } else {
      const fileErr = validatePresentationFile(selectedFile);
      if (fileErr) errors.file = fileErr;
    }

    const gh = validateGitHubUrl(githubUrl);
    if (!gh.valid && gh.error) {
      errors.githubUrl = gh.error;
    }

    return errors;
  }, [teamNumber, teamName, selectedFile, githubUrl]);

  const applyFileSelection = useCallback((file: File | null) => {
    setTouched((prev) => ({ ...prev, file: true }));
    if (!file) return;

    const validationError = validatePresentationFile(file);
    if (validationError) {
      setFieldErrors((prev) => ({ ...prev, file: validationError }));
      return;
    }

    setSelectedFile(file);
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.file;
      return next;
    });
    setSubmitError(null);
    setSubmitErrorHint(null);
    setIsDuplicateError(false);
    if (stage === 'error') setStage('idle');
    soundEngine.playUiClick();
  }, [stage]);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    applyFileSelection(file);
    // Reset value so re-selecting the same file still fires onChange
    e.target.value = '';
  };

  const triggerFilePicker = () => {
    if (isBusy) return;
    soundEngine.playUiClick();
    fileInputRef.current?.click();
  };

  const handleRemoveFile = () => {
    if (isBusy) return;
    soundEngine.playUiClick();
    setSelectedFile(null);
    setTouched((prev) => ({ ...prev, file: true }));
    setFieldErrors((prev) => ({ ...prev, file: 'Please upload your PowerPoint presentation (.ppt or .pptx).' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isBusy) setIsDragging(true);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isBusy && !isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (isBusy) return;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      applyFileSelection(files[0]);
    }
  };

  const executeSubmission = useCallback(async () => {
    if (isSubmittingRef.current) return;

    setTouched({ teamNumber: true, teamName: true, file: true, githubUrl: true });
    const errors = validateAll();
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setSubmitError(null);
      setSubmitErrorHint(null);
      setIsDuplicateError(Boolean(errors.teamNumber && findLocalDuplicate(teamNumber)));
      return;
    }

    if (!selectedFile) return;

    const ghValidation = validateGitHubUrl(githubUrl);
    if (!ghValidation.valid) return;

    isSubmittingRef.current = true;
    setSubmitError(null);
    setSubmitErrorHint(null);
    setIsDuplicateError(false);
    setHealthResult(null);
    setStage('encoding');
    setProgress(4);
    setStageMessage('Reading and encoding your presentation...');

    try {
      const fileBase64 = await readFileAsBase64(selectedFile, (pct) => {
        // Map file reading progress to 5%..42%
        setProgress(Math.max(5, Math.min(42, Math.round(5 + pct * 0.37))));
      });

      setStage('uploading');
      setProgress(46);
      setStageMessage('Creating your team folder & uploading to Google Drive...');

      // Smoothly advance indicator up to 92% while awaiting Apps Script response
      clearUploadTimer();
      uploadTimerRef.current = window.setInterval(() => {
        setProgress((prev) => {
          if (prev >= 92) return prev;
          const step = prev < 70 ? 4 : prev < 85 ? 2 : 1;
          return Math.min(92, prev + step);
        });
      }, 450);

      const safeFileName = sanitizeFileName(selectedFile.name);
      const normNum = normalizeTeamNumber(teamNumber);
      const payload = {
        teamNumber: normNum,
        teamName: teamName.trim(),
        githubUrl: ghValidation.normalized,
        fileName: safeFileName,
        fileSize: selectedFile.size,
        mimeType:
          getFileExtension(selectedFile.name) === '.pptx'
            ? 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
            : 'application/vnd.ms-powerpoint',
        // Matches live Apps Script backend key (`fileData`) as raw Base64 (no data: prefix).
        fileData: fileBase64,
        submittedAt: new Date().toISOString(),
      };

      console.info('[AGENTRON Submissions] Sending submission POST:', {
        endpoint: SUBMISSION_CONFIG.appsScriptUrl,
        teamNumber: payload.teamNumber,
        teamName: payload.teamName,
        expectedFolder: buildTeamFolderName(normNum, teamName),
        fileName: payload.fileName,
        fileSizeBytes: payload.fileSize,
        base64Length: fileBase64.length,
        githubUrl: payload.githubUrl,
      });

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), SUBMISSION_CONFIG.requestTimeoutMs);

      let response: Response;
      try {
        // Simple CORS request (text/plain avoids OPTIONS preflight, which Apps Script does not support).
        // credentials: 'omit' prevents Google multi-account cookie redirect conflicts.
        response = await fetch(SUBMISSION_CONFIG.appsScriptUrl, {
          method: 'POST',
          redirect: 'follow',
          credentials: 'omit',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8',
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
      } finally {
        window.clearTimeout(timeoutId);
      }

      clearUploadTimer();

      const rawText = await response.text();
      console.info('[AGENTRON Submissions] Response received:', {
        status: response.status,
        redirected: response.redirected,
        contentType: response.headers.get('content-type'),
        bodyPreview: rawText.slice(0, 260),
      });

      const looksLikeHtml = /^\s*<!doctype\s+html|^\s*<html/i.test(rawText);

      if (response.status === 401 || response.status === 403 || looksLikeHtml) {
        throw Object.assign(
          new Error(
            'The Google Apps Script Web App rejected the upload (access denied / sign-in redirect).'
          ),
          {
            hint: 'Open your /exec URL in an Incognito browser tab to confirm it returns JSON. In Apps Script, deploy a New version with "Execute as: Me" and "Who has access: Anyone" using google-apps-script/Code.gs.',
          }
        );
      }

      if (!response.ok) {
        throw new Error(`Upload failed with HTTP status ${response.status}. Please try again.`);
      }

      let data: SubmissionApiResponse;
      try {
        data = JSON.parse(rawText) as SubmissionApiResponse;
      } catch {
        throw Object.assign(
          new Error('Received an unexpected non-JSON response from the submission server.'),
          {
            hint: 'Verify google-apps-script/Code.gs is deployed and returns JSON via ContentService.createTextOutput(...).setMimeType(ContentService.MimeType.JSON).',
          }
        );
      }

      const isSuccess = Boolean(data && (data.success === true || data.ok === true));
      if (!isSuccess) {
        const errCode = data?.code ?? '';
        const errMsg = data?.error || data?.message || 'Submission could not be completed. Please try again.';
        console.error('[AGENTRON Submissions] Backend rejected submission:', { code: errCode, error: errMsg });
        if (errCode === 'DUPLICATE_TEAM' || /already submitted|duplicate/i.test(errMsg)) {
          setIsDuplicateError(true);
        }
        throw new Error(errMsg);
      }

      const record: SubmittedRecord = {
        normalizedTeamNumber: normNum,
        teamNumber: teamNumber.trim(),
        teamName: teamName.trim(),
        folderName: data.folderName || buildTeamFolderName(teamNumber, teamName),
        fileName: data.fileName || safeFileName,
        fileSize: selectedFile.size,
        githubUrl: ghValidation.normalized,
        submittedAt: data.submittedAt || new Date().toISOString(),
        folderUrl: data.folderUrl,
        fileUrl: data.fileUrl,
      };

      console.info('[AGENTRON Submissions] Verified submission saved:', record);
      saveSubmittedRecord(record);
      setProgress(100);
      setStageMessage('Submission verified!');
      setSuccessRecord(record);
      setStage('success');
      soundEngine.playUiClick();
    } catch (err) {
      clearUploadTimer();
      setStage('error');
      setProgress(0);
      console.error('[AGENTRON Submissions] Submission error:', err);

      if (err instanceof DOMException && err.name === 'AbortError') {
        setSubmitError('The upload timed out before Google Apps Script finished.');
        setSubmitErrorHint('Check your internet connection or try a smaller PPT/PPTX file, then click Retry.');
      } else if (err instanceof TypeError && /fetch|network|load failed/i.test(err.message)) {
        setSubmitError('Browser could not reach the Google Drive submission server (CORS / 401 / network block).');
        setSubmitErrorHint(
          'Google Apps Script blocks browser requests with no CORS headers whenever the /exec URL returns 401 or redirects to Google Sign-In. Click "Check Connection" below, or open your /exec URL in an Incognito window — it must show JSON {"ok":true,...} instead of asking to sign in. If "Anyone" is blocked by a college/Workspace account, deploy Code.gs from a personal @gmail.com account with Editor access to the parent Drive folder.'
        );
      } else if (err instanceof Error) {
        setSubmitError(err.message);
        const hint = (err as Error & { hint?: string }).hint;
        setSubmitErrorHint(hint ?? null);
      } else {
        setSubmitError('An unexpected error occurred while submitting your project.');
        setSubmitErrorHint('Please wait a moment and try again.');
      }
    } finally {
      isSubmittingRef.current = false;
    }
  }, [clearUploadTimer, githubUrl, selectedFile, teamName, teamNumber, validateAll]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    soundEngine.playUiClick();
    void executeSubmission();
  };

  const handleResetForAnotherTeam = () => {
    soundEngine.playUiClick();
    setTeamNumber('');
    setTeamName('');
    setSelectedFile(null);
    setGithubUrl('');
    setTouched({ teamNumber: false, teamName: false, file: false, githubUrl: false });
    setFieldErrors({});
    setStage('idle');
    setProgress(0);
    setStageMessage('');
    setSubmitError(null);
    setSubmitErrorHint(null);
    setIsDuplicateError(false);
    setSuccessRecord(null);
    setHealthResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  const selectedFileExt = selectedFile ? getFileExtension(selectedFile.name).toUpperCase().replace('.', '') : '';
  const sanitizedSelectedName = selectedFile ? sanitizeFileName(selectedFile.name) : '';

  return (
    <section
      id="submissions-view"
      className="section-shell"
      aria-labelledby="submissions-title"
      style={{
        minHeight: 'calc(100vh - var(--nav-height))',
        paddingTop: 'clamp(1.25rem, 3vw, 2.25rem)',
        paddingBottom: 'clamp(3rem, 6vw, 5rem)',
      }}
    >
      <style>{`
        .sub-wrap {
          max-width: 820px;
          margin: 0 auto;
        }
        .sub-back {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          min-height: 44px;
          padding: 0 1.1rem;
          border-radius: 9999px;
          border: 3px solid var(--comic-ink);
          box-shadow: 3px 3px 0 var(--comic-ink);
          background: #FFFFFF;
          color: var(--comic-ink);
          font: 800 0.86rem 'Plus Jakarta Sans', system-ui, sans-serif;
          cursor: pointer;
          transition: transform 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
        }
        .sub-back:hover {
          background: var(--comic-yellow);
          transform: translate(-2px, -2px);
          box-shadow: 5px 5px 0 var(--comic-ink);
        }

        .sub-badges {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 0.55rem;
          margin-top: 1rem;
        }
        .sub-badge {
          font-size: 0.88rem;
          padding: 3px 10px;
          box-shadow: 3px 3px 0 var(--comic-ink);
        }

        .sub-card {
          position: relative;
          background-color: var(--comic-paper);
          overflow: hidden;
        }
        .sub-card h2, .sub-card h3, .sub-card p, .sub-card label {
          text-shadow: none;
        }

        .sub-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: clamp(1rem, 2.4vw, 1.35rem) clamp(1.2rem, 3vw, 2rem);
          background-color: var(--comic-yellow);
          border-bottom: 4px solid var(--comic-ink);
        }
        .sub-card-header-title {
          margin: 0;
          font-size: clamp(1.65rem, 3.8vw, 2.25rem);
          line-height: 1;
          color: var(--comic-ink);
        }
        .sub-card-header-sub {
          margin: 0.35rem 0 0;
          font: 700 0.88rem 'Plus Jakarta Sans', system-ui, sans-serif;
          color: #262626;
        }
        .sub-card-body {
          padding: clamp(1.25rem, 3.2vw, 2.1rem);
          display: flex;
          flex-direction: column;
          gap: 1.6rem;
        }

        .sub-section {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .sub-section-head {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          padding-bottom: 0.5rem;
          border-bottom: 3px solid var(--comic-ink);
        }
        .sub-step-tag {
          background: var(--comic-ink);
          color: var(--comic-yellow);
          font-size: 0.86rem;
          padding: 2px 9px;
          border: 2px solid var(--comic-ink);
        }
        .sub-section-title {
          margin: 0;
          font-size: clamp(1.3rem, 2.8vw, 1.55rem);
          line-height: 1;
          color: var(--comic-ink);
        }

        .sub-grid-2 {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1rem;
        }

        .sub-field {
          display: flex;
          flex-direction: column;
          gap: 0.42rem;
          min-width: 0;
        }
        .sub-label {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          font: 800 0.86rem 'Plus Jakarta Sans', system-ui, sans-serif;
          color: var(--comic-ink);
          letter-spacing: 0.02em;
        }
        .sub-req {
          color: var(--comic-red);
          font-weight: 900;
        }

        .sub-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }
        .sub-input-icon {
          position: absolute;
          left: 0.85rem;
          color: #475569;
          pointer-events: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .sub-input-status {
          position: absolute;
          right: 0.85rem;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
        }
        .sub-input {
          width: 100%;
          min-height: 48px;
          padding: 0.65rem 0.9rem 0.65rem 2.65rem;
          background: #FFFFFF;
          color: var(--comic-ink);
          border: 3px solid var(--comic-ink);
          box-shadow: 3px 3px 0 var(--comic-ink);
          font: 600 0.96rem 'Plus Jakarta Sans', system-ui, sans-serif;
          transition: transform 0.14s ease, box-shadow 0.14s ease, border-color 0.14s ease, background-color 0.14s ease;
        }
        .sub-input::placeholder {
          color: #94A3B8;
          font-weight: 500;
        }
        .sub-input:focus {
          outline: none;
          border-color: var(--comic-blue);
          box-shadow: 4px 4px 0 var(--comic-blue);
          transform: translate(-1px, -1px);
        }
        .sub-input[data-invalid="true"] {
          border-color: var(--comic-red);
          background: #FEF2F2;
          box-shadow: 3px 3px 0 var(--comic-red);
        }
        .sub-input[data-valid="true"] {
          border-color: #15803D;
          padding-right: 2.6rem;
        }
        .sub-input:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }
        .sub-input--mono {
          font-family: var(--font-mono);
          font-weight: 700;
          letter-spacing: 0.04em;
        }

        .sub-hint {
          margin: 0;
          font: 600 0.78rem 'Plus Jakarta Sans', system-ui, sans-serif;
          color: #475569;
        }
        .sub-field-error {
          margin: 0;
          display: flex;
          align-items: flex-start;
          gap: 0.35rem;
          font: 700 0.8rem 'Plus Jakarta Sans', system-ui, sans-serif;
          color: var(--comic-red);
          line-height: 1.35;
        }
        .sub-field-ok {
          margin: 0;
          display: flex;
          align-items: center;
          gap: 0.35rem;
          font: 700 0.8rem 'Plus Jakarta Sans', system-ui, sans-serif;
          color: #15803D;
        }

        .sub-folder-preview {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.5rem;
          padding: 0.7rem 0.9rem;
          background: #0B1834;
          color: #F8FAFC;
          border: 3px solid var(--comic-ink);
          box-shadow: 3px 3px 0 var(--comic-ink);
          font: 600 0.8rem var(--font-mono);
        }
        .sub-folder-preview-label {
          color: #7DD3FC;
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .sub-folder-preview-path {
          color: var(--comic-yellow);
          word-break: break-all;
          font-weight: 700;
        }

        .sub-dropzone {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          gap: 0.55rem;
          padding: clamp(1.4rem, 3.2vw, 2rem) 1.2rem;
          background: #FFFFFF;
          border: 3px dashed var(--comic-ink);
          box-shadow: 4px 4px 0 var(--comic-ink);
          cursor: pointer;
          transition: transform 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease, border-color 0.16s ease;
        }
        .sub-dropzone:hover:not([data-disabled="true"]) {
          background: #FEF9C3;
          border-style: solid;
          transform: translate(-2px, -2px);
          box-shadow: 6px 6px 0 var(--comic-ink);
        }
        .sub-dropzone[data-dragging="true"] {
          background: #DBEAFE;
          border-color: var(--comic-blue);
          border-style: solid;
          transform: scale(1.01);
          box-shadow: 6px 6px 0 var(--comic-blue);
        }
        .sub-dropzone[data-invalid="true"] {
          background: #FEF2F2;
          border-color: var(--comic-red);
          box-shadow: 4px 4px 0 var(--comic-red);
        }
        .sub-dropzone[data-disabled="true"] {
          opacity: 0.65;
          cursor: not-allowed;
        }
        .sub-drop-icon {
          width: 54px;
          height: 54px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: var(--comic-yellow);
          color: var(--comic-ink);
          border: 3px solid var(--comic-ink);
          box-shadow: 3px 3px 0 var(--comic-ink);
        }
        .sub-drop-title {
          margin: 0.15rem 0 0;
          font: 800 1rem 'Plus Jakarta Sans', system-ui, sans-serif;
          color: var(--comic-ink);
        }
        .sub-drop-sub {
          margin: 0;
          font: 600 0.82rem 'Plus Jakarta Sans', system-ui, sans-serif;
          color: #475569;
        }
        .sub-drop-browse {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          margin-top: 0.3rem;
          padding: 0.35rem 0.9rem;
          background: var(--comic-blue);
          color: #FFFFFF;
          border: 2.5px solid var(--comic-ink);
          box-shadow: 2px 2px 0 var(--comic-ink);
          font: 800 0.8rem 'Plus Jakarta Sans', system-ui, sans-serif;
        }

        .sub-file-card {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 0.85rem;
          padding: 0.9rem 1rem;
          background: #FFFFFF;
          border: 3px solid #15803D;
          box-shadow: 4px 4px 0 var(--comic-ink);
        }
        .sub-file-meta {
          display: flex;
          align-items: center;
          gap: 0.8rem;
          min-width: 0;
          flex: 1 1 220px;
        }
        .sub-file-badge {
          flex-shrink: 0;
          width: 48px;
          height: 48px;
          display: inline-flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: #C1121F;
          color: #FFFFFF;
          border: 3px solid var(--comic-ink);
          box-shadow: 2px 2px 0 var(--comic-ink);
          font: 800 0.68rem var(--font-mono);
          letter-spacing: 0.04em;
        }
        .sub-file-name {
          font: 800 0.94rem 'Plus Jakarta Sans', system-ui, sans-serif;
          color: var(--comic-ink);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .sub-file-size {
          font: 600 0.78rem var(--font-mono);
          color: #475569;
          margin-top: 0.15rem;
        }
        .sub-file-actions {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-shrink: 0;
        }
        .sub-mini-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          min-height: 36px;
          padding: 0 0.78rem;
          border: 2.5px solid var(--comic-ink);
          box-shadow: 2px 2px 0 var(--comic-ink);
          background: var(--comic-yellow);
          color: var(--comic-ink);
          font: 800 0.78rem 'Plus Jakarta Sans', system-ui, sans-serif;
          cursor: pointer;
          transition: transform 0.12s ease, box-shadow 0.12s ease;
        }
        .sub-mini-btn:hover:not(:disabled) {
          transform: translate(-1px, -1px);
          box-shadow: 3px 3px 0 var(--comic-ink);
        }
        .sub-mini-btn--danger {
          background: #FFFFFF;
          color: var(--comic-red);
        }
        .sub-mini-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .sub-progress-box {
          padding: 1rem 1.1rem;
          background: #0B1834;
          border: 3px solid var(--comic-ink);
          box-shadow: 4px 4px 0 var(--comic-ink);
          color: #F8FAFC;
        }
        .sub-progress-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          margin-bottom: 0.55rem;
          font: 700 0.84rem 'Plus Jakarta Sans', system-ui, sans-serif;
        }
        .sub-progress-pct {
          font-family: var(--font-mono);
          color: var(--comic-yellow);
          font-weight: 800;
        }
        .sub-progress-track {
          height: 16px;
          background: #1E293B;
          border: 2px solid #F8FAFC;
          overflow: hidden;
        }
        .sub-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #FFD400 0%, #38BDF8 60%, #22C55E 100%);
          transition: width 0.3s ease;
        }
        .sub-progress-steps {
          display: flex;
          flex-wrap: wrap;
          gap: 0.65rem 1.1rem;
          margin-top: 0.75rem;
          font: 600 0.76rem var(--font-mono);
          color: #CBD5E1;
        }
        .sub-progress-step[data-done="true"] {
          color: #4ADE80;
        }
        .sub-progress-step[data-active="true"] {
          color: var(--comic-yellow);
        }

        .sub-alert {
          display: flex;
          align-items: flex-start;
          gap: 0.8rem;
          padding: 1rem 1.1rem;
          background: #FEF2F2;
          border: 3px solid var(--comic-red);
          box-shadow: 4px 4px 0 var(--comic-ink);
          color: #7F1D1D;
        }
        .sub-alert-title {
          margin: 0;
          font: 800 0.94rem 'Plus Jakarta Sans', system-ui, sans-serif;
          color: #991B1B;
        }
        .sub-alert-msg {
          margin: 0.25rem 0 0;
          font: 600 0.86rem/1.45 'Plus Jakarta Sans', system-ui, sans-serif;
          color: #7F1D1D;
        }
        .sub-alert-hint {
          margin: 0.45rem 0 0;
          font: 600 0.78rem/1.45 'Plus Jakarta Sans', system-ui, sans-serif;
          color: #450A0A;
          padding-top: 0.4rem;
          border-top: 1px dashed rgba(193, 18, 31, 0.35);
        }

        .sub-dup-banner {
          display: flex;
          align-items: flex-start;
          gap: 0.65rem;
          padding: 0.75rem 0.95rem;
          background: #FEF9C3;
          border: 3px solid var(--comic-ink);
          box-shadow: 3px 3px 0 var(--comic-ink);
          color: var(--comic-ink);
          font: 700 0.82rem/1.4 'Plus Jakarta Sans', system-ui, sans-serif;
        }

        .sub-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.85rem;
        }
        .sub-submit {
          flex: 1 1 240px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.6rem;
          min-height: 58px;
          padding: 0 1.4rem;
          background: var(--comic-red);
          color: #FFFFFF;
          border: 3px solid var(--comic-ink);
          box-shadow: 5px 5px 0 var(--comic-ink);
          font-family: var(--font-comic);
          font-size: clamp(1.35rem, 3.2vw, 1.7rem);
          letter-spacing: 0.06em;
          cursor: pointer;
          transition: transform 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
        }
        .sub-submit:hover:not(:disabled) {
          transform: translate(-2px, -2px);
          box-shadow: 7px 7px 0 var(--comic-ink);
        }
        .sub-submit:active:not(:disabled) {
          transform: translate(3px, 3px);
          box-shadow: 2px 2px 0 var(--comic-ink);
        }
        .sub-submit:disabled {
          opacity: 0.78;
          cursor: not-allowed;
        }

        .sub-retry {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.45rem;
          min-height: 44px;
          padding: 0 1.05rem;
          margin-top: 0.65rem;
          background: var(--comic-yellow);
          color: var(--comic-ink);
          border: 3px solid var(--comic-ink);
          box-shadow: 3px 3px 0 var(--comic-ink);
          font: 800 0.84rem 'Plus Jakarta Sans', system-ui, sans-serif;
          cursor: pointer;
          transition: transform 0.14s ease, box-shadow 0.14s ease;
        }
        .sub-retry:hover {
          transform: translate(-1px, -1px);
          box-shadow: 4px 4px 0 var(--comic-ink);
        }

        .sub-success-box {
          padding: clamp(1.5rem, 3.5vw, 2.3rem);
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 1.25rem;
        }
        .sub-success-badge {
          width: 78px;
          height: 78px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: #16A34A;
          color: #FFFFFF;
          border: 4px solid var(--comic-ink);
          box-shadow: 5px 5px 0 var(--comic-ink);
        }
        .sub-success-grid {
          width: 100%;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.75rem;
          text-align: left;
        }
        .sub-success-item {
          padding: 0.75rem 0.9rem;
          background: #FFFFFF;
          border: 3px solid var(--comic-ink);
          box-shadow: 3px 3px 0 var(--comic-ink);
          min-width: 0;
        }
        .sub-success-item--wide {
          grid-column: 1 / -1;
        }
        .sub-success-key {
          font: 800 0.68rem 'Plus Jakarta Sans', system-ui, sans-serif;
          letter-spacing: 0.08em;
          color: var(--comic-red);
          text-transform: uppercase;
        }
        .sub-success-val {
          margin-top: 0.2rem;
          font: 700 0.92rem 'Plus Jakarta Sans', system-ui, sans-serif;
          color: var(--comic-ink);
          word-break: break-word;
        }
        .sub-success-link {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          color: var(--comic-blue);
          text-decoration: underline;
          text-underline-offset: 2px;
        }
        .sub-secondary-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.45rem;
          min-height: 48px;
          padding: 0 1.2rem;
          background: #FFFFFF;
          color: var(--comic-ink);
          border: 3px solid var(--comic-ink);
          box-shadow: 4px 4px 0 var(--comic-ink);
          font: 800 0.9rem 'Plus Jakarta Sans', system-ui, sans-serif;
          cursor: pointer;
          transition: transform 0.14s ease, box-shadow 0.14s ease, background-color 0.14s ease;
        }
        .sub-secondary-btn:hover {
          background: var(--comic-yellow);
          transform: translate(-2px, -2px);
          box-shadow: 6px 6px 0 var(--comic-ink);
        }

        .sub-cameo-row {
          display: flex;
          justify-content: center;
          margin-top: 1.8rem;
        }
        .sub-footer-note {
          margin: 0;
          text-align: center;
          font: 600 0.78rem 'Plus Jakarta Sans', system-ui, sans-serif;
          color: #475569;
        }

        .sub-spin {
          animation: subSpin 0.85s linear infinite;
        }
        @keyframes subSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (max-width: 640px) {
          .sub-grid-2, .sub-success-grid {
            grid-template-columns: 1fr;
          }
          .sub-file-card {
            align-items: flex-start;
          }
          .sub-file-actions {
            width: 100%;
          }
          .sub-file-actions .sub-mini-btn {
            flex: 1 1 0;
            justify-content: center;
          }
          .sub-actions {
            flex-direction: column;
            align-items: stretch;
          }
          .sub-card-header {
            flex-direction: column;
            align-items: flex-start;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .sub-back, .sub-input, .sub-dropzone, .sub-submit, .sub-secondary-btn, .sub-mini-btn, .sub-retry {
            transition: none;
          }
          .sub-spin {
            animation-duration: 2.5s;
          }
        }
      `}</style>

      <div className="container sub-wrap">
        <button
          type="button"
          className="sub-back"
          onClick={() => {
            soundEngine.playUiClick();
            onBackHome();
          }}
        >
          <ArrowLeft size={16} strokeWidth={2.8} />
          Back to Home
        </button>

        <div style={{ textAlign: 'center', margin: '1.5rem 0 2rem' }}>
          <h1
            id="submissions-title"
            className="font-comic"
            style={{
              margin: 0,
              fontSize: 'clamp(2.5rem, 7vw, 4.3rem)',
              lineHeight: 1,
              color: 'var(--comic-yellow)',
              textShadow: '4px 4px 0 var(--comic-ink)',
            }}
          >
            PROJECT SUBMISSIONS
          </h1>
          <p
            style={{
              margin: '0.65rem auto 0',
              maxWidth: '560px',
              fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
              fontSize: '1rem',
              fontWeight: 600,
              color: '#E2E8F0',
            }}
          >
            Upload your presentation deck and GitHub repository for {EVENT_CONFIG.eventName} 2K26.
          </p>
          <div className="sub-badges" aria-label="Submission rules">
            <span className="comic-sticker sub-badge" style={{ background: '#FFFFFF', color: 'var(--comic-ink)' }}>
              .PPT / .PPTX ONLY
            </span>
            <span className="comic-sticker sub-badge" style={{ background: 'var(--comic-yellow)', color: 'var(--comic-ink)' }}>
              MAX {SUBMISSION_CONFIG.maxFileSizeLabel}
            </span>
            <span className="comic-sticker sub-badge" style={{ background: '#0B1834', color: '#7DD3FC' }}>
              GOOGLE DRIVE UPLOAD
            </span>
            <span className="comic-sticker sub-badge" style={{ background: 'var(--comic-red)', color: '#FFFFFF' }}>
              ONE PER TEAM
            </span>
          </div>
        </div>

        <motion.div
          data-chibi-clear="true"
          className="sub-card comic-panel comic-dots"
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="sub-card-header">
            <div>
              <h2 className="sub-card-header-title font-comic">
                {stage === 'success' ? 'SUBMISSION CONFIRMED!' : 'SUBMIT YOUR BUILD'}
              </h2>
              <p className="sub-card-header-sub">
                {stage === 'success'
                  ? 'Your presentation and GitHub link are saved in Google Drive.'
                  : 'All fields are mandatory. Double-check your team number before uploading.'}
              </p>
            </div>
            <span
              className="comic-sticker"
              style={{
                background: stage === 'success' ? '#16A34A' : 'var(--comic-ink)',
                color: stage === 'success' ? '#FFFFFF' : 'var(--comic-yellow)',
                fontSize: '0.92rem',
                whiteSpace: 'nowrap',
              }}
            >
              {stage === 'success' ? 'SAVED TO DRIVE' : 'OFFICIAL PORTAL'}
            </span>
          </div>

          <AnimatePresence mode="wait">
            {stage === 'success' && successRecord ? (
              <motion.div
                key="success"
                className="sub-success-box"
                role="status"
                aria-live="polite"
                initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="sub-success-badge" aria-hidden="true">
                  <CheckCircle2 size={42} strokeWidth={2.6} />
                </div>

                <div>
                  <h3
                    className="font-comic"
                    style={{
                      margin: 0,
                      fontSize: 'clamp(1.8rem, 4.5vw, 2.4rem)',
                      lineHeight: 1.05,
                      color: 'var(--comic-ink)',
                    }}
                  >
                    MISSION UPLOADED!
                  </h3>
                  <p
                    style={{
                      margin: '0.45rem auto 0',
                      maxWidth: '520px',
                      font: "600 0.94rem/1.5 'Plus Jakarta Sans', system-ui, sans-serif",
                      color: '#334155',
                    }}
                  >
                    Team <strong>{successRecord.normalizedTeamNumber}</strong> ({successRecord.teamName}) has been
                    submitted successfully. Duplicate uploads for this team number are now locked.
                  </p>
                </div>

                <div className="sub-success-grid">
                  <div className="sub-success-item">
                    <div className="sub-success-key">Team Number</div>
                    <div className="sub-success-val font-mono">{successRecord.normalizedTeamNumber}</div>
                  </div>
                  <div className="sub-success-item">
                    <div className="sub-success-key">Team Name</div>
                    <div className="sub-success-val">{successRecord.teamName}</div>
                  </div>
                  <div className="sub-success-item sub-success-item--wide">
                    <div className="sub-success-key">Google Drive Folder</div>
                    <div className="sub-success-val font-mono" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <FolderOpen size={16} strokeWidth={2.4} style={{ color: '#B45309', flexShrink: 0 }} />
                      <span>{successRecord.folderName}</span>
                      {successRecord.folderUrl && (
                        <a
                          href={successRecord.folderUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="sub-success-link"
                          style={{ fontSize: '0.82rem', fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
                        >
                          Open Folder <ExternalLink size={13} />
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="sub-success-item">
                    <div className="sub-success-key">Uploaded Presentation</div>
                    <div className="sub-success-val">
                      {successRecord.fileName}
                      <span style={{ display: 'block', fontSize: '0.76rem', color: '#475569', fontFamily: 'var(--font-mono)' }}>
                        {formatFileSize(successRecord.fileSize)}
                      </span>
                      {successRecord.fileUrl && (
                        <a
                          href={successRecord.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="sub-success-link"
                          style={{ display: 'inline-flex', marginTop: '0.2rem', fontSize: '0.78rem', fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
                        >
                          Open File <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="sub-success-item">
                    <div className="sub-success-key">GitHub File Saved</div>
                    <div className="sub-success-val font-mono" style={{ fontSize: '0.84rem' }}>
                      {SUBMISSION_CONFIG.githubFileName}
                      <a
                        href={successRecord.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="sub-success-link"
                        style={{ display: 'flex', marginTop: '0.18rem', fontSize: '0.78rem', fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
                      >
                        View Repository <ExternalLink size={12} />
                      </a>
                    </div>
                  </div>
                  <div className="sub-success-item sub-success-item--wide">
                    <div className="sub-success-key">Submitted At</div>
                    <div className="sub-success-val font-mono" style={{ fontSize: '0.84rem' }}>
                      {new Date(successRecord.submittedAt).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="sub-actions" style={{ justifyContent: 'center', width: '100%' }}>
                  <button type="button" className="sub-secondary-btn" onClick={handleResetForAnotherTeam}>
                    <RotateCcw size={16} strokeWidth={2.6} />
                    Submit Another Team
                  </button>
                  <button
                    type="button"
                    className="sub-submit"
                    style={{ flex: '0 1 auto', minHeight: '48px', fontSize: '1.25rem' }}
                    onClick={() => {
                      soundEngine.playUiClick();
                      onBackHome();
                    }}
                  >
                    <ArrowLeft size={18} strokeWidth={2.6} />
                    BACK TO HOME
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                className="sub-card-body"
                onSubmit={handleSubmit}
                noValidate
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0 }}
              >
                {/* Section 1: Team Details */}
                <div className="sub-section">
                  <div className="sub-section-head">
                    <span className="sub-step-tag font-comic">01</span>
                    <h3 className="sub-section-title font-comic">TEAM DETAILS</h3>
                  </div>

                  <div className="sub-grid-2">
                    <div className="sub-field">
                      <label htmlFor="sub-team-number" className="sub-label">
                        Team Number <span className="sub-req" aria-hidden="true">*</span>
                      </label>
                      <div className="sub-input-wrap">
                        <span className="sub-input-icon" aria-hidden="true">
                          <Hash size={17} strokeWidth={2.4} />
                        </span>
                        <input
                          id="sub-team-number"
                          name="teamNumber"
                          type="text"
                          required
                          disabled={isBusy}
                          placeholder="001"
                          autoComplete="off"
                          value={teamNumber}
                          onChange={(e) => {
                            const val = e.target.value;
                            setTeamNumber(val);
                            setIsDuplicateError(false);
                            if (touched.teamNumber) {
                              setFieldErrors((prev) => {
                                const next = { ...prev };
                                const trimmed = val.trim();
                                if (!trimmed) next.teamNumber = 'Team number is required.';
                                else if (!normalizeTeamNumber(trimmed)) next.teamNumber = 'Use letters, numbers, or dashes.';
                                else if (findLocalDuplicate(trimmed)) {
                                  const dup = findLocalDuplicate(trimmed)!;
                                  next.teamNumber = `Team ${dup.normalizedTeamNumber} already submitted (${dup.folderName}).`;
                                } else delete next.teamNumber;
                                return next;
                              });
                            }
                          }}
                          onBlur={() => {
                            setTouched((prev) => ({ ...prev, teamNumber: true }));
                            const trimmed = teamNumber.trim();
                            setFieldErrors((prev) => {
                              const next = { ...prev };
                              if (!trimmed) next.teamNumber = 'Team number is required.';
                              else if (!normalizeTeamNumber(trimmed)) next.teamNumber = 'Use letters, numbers, or dashes.';
                              else if (findLocalDuplicate(trimmed)) {
                                const dup = findLocalDuplicate(trimmed)!;
                                next.teamNumber = `Team ${dup.normalizedTeamNumber} already submitted (${dup.folderName}).`;
                              } else delete next.teamNumber;
                              return next;
                            });
                          }}
                          data-invalid={Boolean(touched.teamNumber && fieldErrors.teamNumber)}
                          aria-invalid={Boolean(touched.teamNumber && fieldErrors.teamNumber)}
                          aria-describedby="sub-team-number-help"
                          className="sub-input sub-input--mono"
                        />
                      </div>
                      {touched.teamNumber && fieldErrors.teamNumber ? (
                        <p id="sub-team-number-help" className="sub-field-error" role="alert">
                          <AlertTriangle size={14} strokeWidth={2.5} style={{ flexShrink: 0, marginTop: 1 }} />
                          {fieldErrors.teamNumber}
                        </p>
                      ) : (
                        <p id="sub-team-number-help" className="sub-hint">
                          Example: <strong className="font-mono">001</strong> or <strong className="font-mono">T-01</strong>
                        </p>
                      )}
                    </div>

                    <div className="sub-field">
                      <label htmlFor="sub-team-name" className="sub-label">
                        Team Name <span className="sub-req" aria-hidden="true">*</span>
                      </label>
                      <div className="sub-input-wrap">
                        <span className="sub-input-icon" aria-hidden="true">
                          <Users size={17} strokeWidth={2.4} />
                        </span>
                        <input
                          id="sub-team-name"
                          name="teamName"
                          type="text"
                          required
                          disabled={isBusy}
                          maxLength={80}
                          placeholder="Example Team"
                          autoComplete="off"
                          value={teamName}
                          onChange={(e) => {
                            const val = e.target.value;
                            setTeamName(val);
                            if (touched.teamName) {
                              setFieldErrors((prev) => {
                                const next = { ...prev };
                                if (!val.trim()) next.teamName = 'Team name is required.';
                                else if (val.trim().length < 2) next.teamName = 'Team name must be at least 2 characters.';
                                else delete next.teamName;
                                return next;
                              });
                            }
                          }}
                          onBlur={() => {
                            setTouched((prev) => ({ ...prev, teamName: true }));
                            setFieldErrors((prev) => {
                              const next = { ...prev };
                              if (!teamName.trim()) next.teamName = 'Team name is required.';
                              else if (teamName.trim().length < 2) next.teamName = 'Team name must be at least 2 characters.';
                              else delete next.teamName;
                              return next;
                            });
                          }}
                          data-invalid={Boolean(touched.teamName && fieldErrors.teamName)}
                          aria-invalid={Boolean(touched.teamName && fieldErrors.teamName)}
                          aria-describedby="sub-team-name-help"
                          className="sub-input"
                        />
                      </div>
                      {touched.teamName && fieldErrors.teamName ? (
                        <p id="sub-team-name-help" className="sub-field-error" role="alert">
                          <AlertTriangle size={14} strokeWidth={2.5} style={{ flexShrink: 0, marginTop: 1 }} />
                          {fieldErrors.teamName}
                        </p>
                      ) : (
                        <p id="sub-team-name-help" className="sub-hint">
                          Official registered team name.
                        </p>
                      )}
                    </div>
                  </div>

                  {folderPreview && (
                    <div className="sub-folder-preview" aria-live="polite">
                      <FolderOpen size={15} strokeWidth={2.4} style={{ color: '#7DD3FC', flexShrink: 0 }} />
                      <span className="sub-folder-preview-label">Drive Folder:</span>
                      <span className="sub-folder-preview-path">Hackathon Submissions / {folderPreview}</span>
                    </div>
                  )}

                  {localDuplicate && (
                    <div className="sub-dup-banner" role="alert">
                      <ShieldCheck size={18} strokeWidth={2.5} style={{ flexShrink: 0, marginTop: 1 }} />
                      <div>
                        Team <strong>{localDuplicate.normalizedTeamNumber}</strong> was already submitted from this browser
                        on {new Date(localDuplicate.submittedAt).toLocaleString()} into{' '}
                        <span className="font-mono">{localDuplicate.folderName}</span>. Duplicate submissions are blocked.
                      </div>
                    </div>
                  )}
                </div>

                {/* Section 2: Project Submission */}
                <div className="sub-section">
                  <div className="sub-section-head">
                    <span className="sub-step-tag font-comic">02</span>
                    <h3 className="sub-section-title font-comic">PROJECT SUBMISSION</h3>
                  </div>

                  {/* PPT Upload */}
                  <div className="sub-field">
                    <label htmlFor="sub-ppt-input" className="sub-label">
                      Upload Presentation (PPT / PPTX) <span className="sub-req" aria-hidden="true">*</span>
                    </label>

                    <input
                      ref={fileInputRef}
                      id="sub-ppt-input"
                      type="file"
                      accept=".ppt,.pptx,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                      disabled={isBusy}
                      onChange={handleFileInputChange}
                      style={{ display: 'none' }}
                    />

                    {!selectedFile ? (
                      <div
                        role="button"
                        tabIndex={isBusy ? -1 : 0}
                        aria-label="Upload PowerPoint presentation file. Drag and drop or press Enter to browse."
                        aria-invalid={Boolean(touched.file && fieldErrors.file)}
                        aria-describedby="sub-file-help"
                        className="sub-dropzone"
                        data-dragging={isDragging}
                        data-invalid={Boolean(touched.file && fieldErrors.file)}
                        data-disabled={isBusy}
                        onClick={triggerFilePicker}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            triggerFilePicker();
                          }
                        }}
                        onDragEnter={handleDragEnter}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                      >
                        <span className="sub-drop-icon" aria-hidden="true">
                          <UploadCloud size={28} strokeWidth={2.4} />
                        </span>
                        <p className="sub-drop-title">
                          {isDragging ? 'Drop your PowerPoint file here!' : 'Drag & drop your PPT / PPTX here'}
                        </p>
                        <p className="sub-drop-sub">
                          Accepted formats: <strong>.ppt</strong>, <strong>.pptx</strong> &middot; Maximum size:{' '}
                          <strong>{SUBMISSION_CONFIG.maxFileSizeLabel}</strong>
                        </p>
                        <span className="sub-drop-browse">Browse Files</span>
                      </div>
                    ) : (
                      <div
                        className="sub-file-card"
                        onDragEnter={handleDragEnter}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        style={
                          isDragging
                            ? { borderColor: 'var(--comic-blue)', background: '#EFF6FF' }
                            : undefined
                        }
                      >
                        <div className="sub-file-meta">
                          <div className="sub-file-badge" aria-hidden="true">
                            <FileText size={18} strokeWidth={2.4} />
                            <span>{selectedFileExt || 'PPT'}</span>
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div className="sub-file-name" title={selectedFile.name}>
                              {selectedFile.name}
                            </div>
                            <div className="sub-file-size">
                              {formatFileSize(selectedFile.size)} &middot; Ready to upload
                              {sanitizedSelectedName !== selectedFile.name && (
                                <> &middot; Saved as {sanitizedSelectedName}</>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="sub-file-actions">
                          <button
                            type="button"
                            className="sub-mini-btn"
                            disabled={isBusy}
                            onClick={triggerFilePicker}
                          >
                            <RefreshCw size={14} strokeWidth={2.5} />
                            Replace
                          </button>
                          <button
                            type="button"
                            className="sub-mini-btn sub-mini-btn--danger"
                            disabled={isBusy}
                            aria-label="Remove selected file"
                            onClick={handleRemoveFile}
                          >
                            <Trash2 size={14} strokeWidth={2.5} />
                            Remove
                          </button>
                        </div>
                      </div>
                    )}

                    {touched.file && fieldErrors.file ? (
                      <p id="sub-file-help" className="sub-field-error" role="alert">
                        <AlertTriangle size={14} strokeWidth={2.5} style={{ flexShrink: 0, marginTop: 1 }} />
                        {fieldErrors.file}
                      </p>
                    ) : (
                      <p id="sub-file-help" className="sub-hint">
                        Upload will be stored directly inside your team folder in Google Drive.
                      </p>
                    )}
                  </div>

                  {/* GitHub Repository URL */}
                  <div className="sub-field">
                    <label htmlFor="sub-github-url" className="sub-label">
                      GitHub Repository URL <span className="sub-req" aria-hidden="true">*</span>
                    </label>
                    <div className="sub-input-wrap">
                      <span className="sub-input-icon" aria-hidden="true">
                        <Github size={17} strokeWidth={2.4} />
                      </span>
                      <input
                        id="sub-github-url"
                        name="githubUrl"
                        type="url"
                        required
                        disabled={isBusy}
                        inputMode="url"
                        placeholder="https://github.com/username/repository"
                        autoComplete="off"
                        value={githubUrl}
                        onChange={(e) => {
                          const val = e.target.value;
                          setGithubUrl(val);
                          if (touched.githubUrl) {
                            const check = validateGitHubUrl(val);
                            setFieldErrors((prev) => {
                              const next = { ...prev };
                              if (!check.valid && check.error) next.githubUrl = check.error;
                              else delete next.githubUrl;
                              return next;
                            });
                          }
                        }}
                        onBlur={() => {
                          setTouched((prev) => ({ ...prev, githubUrl: true }));
                          const check = validateGitHubUrl(githubUrl);
                          setFieldErrors((prev) => {
                            const next = { ...prev };
                            if (!check.valid && check.error) next.githubUrl = check.error;
                            else delete next.githubUrl;
                            return next;
                          });
                        }}
                        data-invalid={Boolean(touched.githubUrl && fieldErrors.githubUrl)}
                        data-valid={Boolean(githubUrl.trim() && githubCheck.valid)}
                        aria-invalid={Boolean(touched.githubUrl && fieldErrors.githubUrl)}
                        aria-describedby="sub-github-help"
                        className="sub-input"
                      />
                      {githubUrl.trim() && githubCheck.valid && (
                        <span className="sub-input-status" style={{ color: '#15803D' }} aria-hidden="true">
                          <Check size={18} strokeWidth={3} />
                        </span>
                      )}
                    </div>
                    {touched.githubUrl && fieldErrors.githubUrl ? (
                      <p id="sub-github-help" className="sub-field-error" role="alert">
                        <AlertTriangle size={14} strokeWidth={2.5} style={{ flexShrink: 0, marginTop: 1 }} />
                        {fieldErrors.githubUrl}
                      </p>
                    ) : githubUrl.trim() && githubCheck.valid ? (
                      <p id="sub-github-help" className="sub-field-ok">
                        <CheckCircle2 size={14} strokeWidth={2.6} />
                        Valid GitHub repository URL — will be saved as{' '}
                        <span className="font-mono">{SUBMISSION_CONFIG.githubFileName}</span>
                      </p>
                    ) : (
                      <p id="sub-github-help" className="sub-hint">
                        Saved inside your folder as <strong className="font-mono">{SUBMISSION_CONFIG.githubFileName}</strong>.
                      </p>
                    )}
                  </div>
                </div>

                {/* Progress Indicator */}
                {isBusy && (
                  <div className="sub-progress-box" role="status" aria-live="polite">
                    <div className="sub-progress-top">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Loader2 size={16} strokeWidth={2.8} className="sub-spin" />
                        {stageMessage}
                      </span>
                      <span className="sub-progress-pct">{progress}%</span>
                    </div>
                    <div
                      className="sub-progress-track"
                      role="progressbar"
                      aria-valuenow={progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div className="sub-progress-fill" style={{ width: `${progress}%` }} />
                    </div>
                    <div className="sub-progress-steps">
                      <span className="sub-progress-step" data-done="true">
                        [✓] Validated
                      </span>
                      <span
                        className="sub-progress-step"
                        data-active={stage === 'encoding'}
                        data-done={stage === 'uploading'}
                      >
                        [{stage === 'uploading' ? '✓' : '…'}] Encode PPT
                      </span>
                      <span className="sub-progress-step" data-active={stage === 'uploading'}>
                        [{stage === 'uploading' ? '…' : ' '}] Upload to Drive
                      </span>
                    </div>
                  </div>
                )}

                {/* Error Alert + Retry */}
                {stage === 'error' && submitError && (
                  <div className="sub-alert" role="alert">
                    <AlertTriangle size={22} strokeWidth={2.6} style={{ flexShrink: 0, marginTop: 2, color: 'var(--comic-red)' }} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <p className="sub-alert-title">
                        {isDuplicateError ? 'Duplicate Submission Blocked' : 'Submission Failed'}
                      </p>
                      <p className="sub-alert-msg">{submitError}</p>
                      {submitErrorHint && <p className="sub-alert-hint">{submitErrorHint}</p>}
                      {!isDuplicateError && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', alignItems: 'center' }}>
                          <button
                            type="button"
                            className="sub-retry"
                            onClick={() => {
                              soundEngine.playUiClick();
                              void executeSubmission();
                            }}
                          >
                            <RefreshCw size={15} strokeWidth={2.6} />
                            Retry Upload
                          </button>
                          <button
                            type="button"
                            className="sub-retry"
                            disabled={checkingEndpoint}
                            style={{ background: '#FFFFFF' }}
                            onClick={async () => {
                              soundEngine.playUiClick();
                              setCheckingEndpoint(true);
                              setHealthResult(null);
                              const res = await checkSubmissionEndpoint();
                              setHealthResult(res);
                              setCheckingEndpoint(false);
                            }}
                          >
                            {checkingEndpoint ? (
                              <Loader2 size={15} strokeWidth={2.6} className="sub-spin" />
                            ) : (
                              <ShieldCheck size={15} strokeWidth={2.6} />
                            )}
                            {checkingEndpoint ? 'Checking...' : 'Check Connection'}
                          </button>
                        </div>
                      )}
                      {healthResult && (
                        <p
                          className="sub-alert-hint"
                          style={{
                            color: healthResult.ok ? '#166534' : '#7F1D1D',
                            borderTopColor: healthResult.ok ? 'rgba(22, 101, 52, 0.35)' : undefined,
                          }}
                        >
                          <strong>{healthResult.ok ? 'Endpoint OK:' : 'Diagnostic:'}</strong> {healthResult.message}
                          {healthResult.details ? ` ${healthResult.details}` : ''}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                <div className="sub-actions">
                  <button
                    type="submit"
                    className="sub-submit"
                    disabled={isBusy || Boolean(localDuplicate)}
                  >
                    {stage === 'encoding' ? (
                      <>
                        <Loader2 size={20} strokeWidth={2.8} className="sub-spin" />
                        PREPARING FILE...
                      </>
                    ) : stage === 'uploading' ? (
                      <>
                        <Loader2 size={20} strokeWidth={2.8} className="sub-spin" />
                        UPLOADING TO DRIVE...
                      </>
                    ) : (
                      <>
                        <Send size={20} strokeWidth={2.6} />
                        SUBMIT PROJECT
                      </>
                    )}
                  </button>
                </div>

                <p className="sub-footer-note">
                  Files are uploaded directly to Google Drive via Google Apps Script &middot; No external database is used.
                </p>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>

        <div className="sub-cameo-row">
          <ComicCameo
            avatar={<CaptainAmerica compact interactive={false} />}
            bg="#1E3A8A"
            alt="Captain America raising his vibranium shield"
            name="CAPTAIN"
            quote="Check your team number and ship it clean, soldier!"
            tilt={-3}
            size="clamp(82px, 9.5vw, 106px)"
          />
        </div>
      </div>
    </section>
  );
};
