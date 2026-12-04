import * as MediaLibrary from 'expo-media-library/legacy';
import * as Sharing from 'expo-sharing';
import type { ComponentRef, RefObject } from 'react';
import { Platform, type View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

export type ShareImageResult = 'shared' | 'saved' | 'cancelled' | 'unavailable' | 'denied';

/** PNG of a mounted view: a file uri on Android and iOS, a data uri on the web. */
export async function captureViewImage(view: RefObject<ComponentRef<typeof View> | null>): Promise<string> {
  return captureRef(view, {
    format: 'png',
    quality: 1,
    result: Platform.OS === 'web' ? 'data-uri' : 'tmpfile',
  });
}

function dataUriToFile(dataUri: string, fileName: string): File {
  const [header, base64 = ''] = dataUri.split(',');
  const mime = /data:([^;]+)/.exec(header ?? '')?.[1] ?? 'image/png';
  const bytes = atob(base64);
  const buffer = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) buffer[i] = bytes.charCodeAt(i);
  return new File([buffer], fileName, { type: mime });
}

function downloadOnWeb(dataUri: string, fileName: string): void {
  const link = document.createElement('a');
  link.href = dataUri;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function isAbort(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

/**
 * Opens the system share sheet with the image, where the player picks
 * Instagram, Facebook, X, Messenger, and so on. A browser without file sharing
 * downloads the image instead.
 */
export async function shareImage(uri: string, options: { fileName: string; title: string; text: string }): Promise<ShareImageResult> {
  if (Platform.OS === 'web') {
    const file = dataUriToFile(uri, options.fileName);
    if (typeof navigator !== 'undefined' && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: options.title, text: options.text });
        return 'shared';
      } catch (error: unknown) {
        if (isAbort(error)) return 'cancelled';
        throw error;
      }
    }
    downloadOnWeb(uri, options.fileName);
    return 'saved';
  }
  if (!(await Sharing.isAvailableAsync())) return 'unavailable';
  await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: options.title });
  return 'shared';
}

/** Saves the image to the photo library, or downloads it on the web. */
export async function saveImage(uri: string, fileName: string): Promise<ShareImageResult> {
  if (Platform.OS === 'web') {
    downloadOnWeb(uri, fileName);
    return 'saved';
  }
  const permission = await MediaLibrary.requestPermissionsAsync(true);
  if (!permission.granted) return 'denied';
  await MediaLibrary.saveToLibraryAsync(uri);
  return 'saved';
}
