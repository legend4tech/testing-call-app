/**
 * Shared file interface used for displaying files in SharedFiles, FileDetails, and file components
 */
export interface SharedFile {
  id: string;
  type: string;
  thumbnail: string;
  file_url: string;
  file_name: string;
  created_at: string;
  message_text?: string;
  sender_id: string;
  sender_name?: string;
  conversation_id: string;
}

export const ACCEPTED_IMAGE_TYPES = [
  "image/png",
  "image/webp",
  "image/jpg",
  "image/jpeg",
  "image/gif",
  "image/avif",
  "image/svg+xml",
];

export const ACCEPTED_VIDEO_TYPES = ["video/mp4", "video/mov", "video/avi"];
export const ACCEPTED_AUDIO_TYPES = ["audio/m4a"];
export const ACCEPTED_DOCUMENT_TYPES = [
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/pdf",
  "text/plain",
  "application/rtf",
  "application/vnd.oasis.opendocument.text",
  "application/vnd.oasis.opendocument.spreadsheet",
  "application/vnd.oasis.opendocument.presentation",
  "application/x-iwork-pages-sffpages",
  "application/x-iwork-keynote-sffkey",
  "application/x-iwork-numbers-sffnumbers",
  "text/html",
  "application/xml",
];
