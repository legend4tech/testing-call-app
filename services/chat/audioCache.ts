import * as FileSystem from 'expo-file-system/legacy';

const AUDIO_DIR = `${FileSystem.documentDirectory}audio/`;

export const ensureAudioDir = async () => {
  try {
    await FileSystem.makeDirectoryAsync(AUDIO_DIR, { intermediates: true });
  } catch {
    // Directory may already exist
  }
};

export const downloadIfNeeded = async (remoteUrl: string, id: string) => {
  await ensureAudioDir();
  const target = `${AUDIO_DIR}${id}.m4a`;
  const info = await FileSystem.getInfoAsync(target);
  if (info.exists) return target;
  const { uri } = await FileSystem.downloadAsync(remoteUrl, target);
  return uri;
};

export const cleanupOrphans = async (validPaths: Set<string>) => {
  await ensureAudioDir();
  const entries = await FileSystem.readDirectoryAsync(AUDIO_DIR);
  for (const entry of entries) {
    const fullPath = `${AUDIO_DIR}${entry}`;
    if (!validPaths.has(fullPath)) {
      try {
        await FileSystem.deleteAsync(fullPath, { idempotent: true });
      } catch {
        // Ignore cleanup errors
      }
    }
  }
};

