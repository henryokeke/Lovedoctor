import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { FIREBASE_PROJECT_ID, storage } from '../firebase';

export type MediaKind = 'video' | 'audio';
export type UploadFolder = 'education' | 'mc' | 'radio';

const MAX_BYTES: Record<MediaKind, number> = {
  video: 100 * 1024 * 1024, // 100 MB
  audio: 50 * 1024 * 1024, // 50 MB
};

function sanitizeFileName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'media';
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function uploadMediaFileToStorage(
  file: File,
  folder: UploadFolder,
  kind: MediaKind,
  onProgress?: (percent: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const expectedPrefix = `${kind}/`;
    if (!file.type || !file.type.startsWith(expectedPrefix)) {
      reject(
        new Error(
          kind === 'video'
            ? 'Please select a valid video file (MP4, WebM, or MOV).'
            : 'Please select a valid audio file (MP3, WAV, M4A, or OGG).'
        )
      );
      return;
    }

    const maxBytes = MAX_BYTES[kind];
    if (file.size > maxBytes) {
      reject(
        new Error(
          `That ${kind} file is too large (${formatFileSize(file.size)}). Maximum allowed size is ${Math.round(maxBytes / (1024 * 1024))} MB.`
        )
      );
      return;
    }

    const rootDir = kind === 'video' ? 'videos' : 'audio';
    const path = `${rootDir}/${folder}/${Date.now()}-${sanitizeFileName(file.name)}`;
    const storageRef = ref(storage, path);

    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
    });

    task.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0 && onProgress) {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          onProgress(pct);
        }
      },
      (error) => {
        const code = (error as { code?: string })?.code ?? '';
        if (code === 'storage/unauthorized' || code === 'storage/unauthenticated') {
          reject(
            new Error(
              `Upload blocked by Firebase Storage rules. Make sure you are signed in with an authorized admin account and that Storage rules allow admin uploads in Firebase Console (project ${FIREBASE_PROJECT_ID}).`
            )
          );
          return;
        }
        if (code === 'storage/bucket-not-found' || code === 'storage/project-not-found') {
          reject(
            new Error(
              `Firebase Storage is not enabled yet. Open Firebase Console → Storage (${FIREBASE_PROJECT_ID}) and click "Get Started" once to enable direct video uploads.`
            )
          );
          return;
        }
        if (code === 'storage/retry-limit-exceeded') {
          reject(
            new Error('Upload timed out due to a slow connection. Please try again with a smaller file or stronger internet connection.')
          );
          return;
        }
        reject(new Error(error.message || `Could not upload the ${kind} file.`));
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          onProgress?.(100);
          resolve(url);
        } catch (err) {
          reject(
            new Error(
              err instanceof Error
                ? err.message
                : `Uploaded ${kind}, but could not retrieve its playback URL.`
            )
          );
        }
      }
    );
  });
}
