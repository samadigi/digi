import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'admin' | 'member';
export type UserStatus = 'active' | 'inactive';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  status: UserStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  createdBy?: string;
}

export type VideoType = 'youtube' | 'upload';
export type AttachmentSource = 'gdrive' | 'upload' | 'link';

export interface AttachmentFile {
  id: string;
  name: string;
  url: string;
  source: AttachmentSource;
}

export interface Material {
  id: string;
  title: string;
  category: string;
  description: string;
  contentHtml: string;
  videoType: VideoType;
  videoUrl: string;
  thumbnailUrl?: string;
  attachments: AttachmentFile[];
  published: boolean;
  order?: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  createdBy?: string;
}

export interface MaterialInput {
  title: string;
  category: string;
  description: string;
  contentHtml: string;
  videoType: VideoType;
  videoUrl: string;
  thumbnailUrl?: string;
  attachments: AttachmentFile[];
  published: boolean;
  order?: number;
}

export interface ToolItem {
  id: string;
  name: string;
  category: string;
  description: string;
  thumbnailUrl: string;
  url: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  createdBy?: string;
}

export interface ToolInput {
  name: string;
  category: string;
  description: string;
  thumbnailUrl: string;
  url: string;
}

export type ThemeId =
  | 'sama-digi-navy'
  | 'daylight-paper'
  | 'monochrome-studio'
  | 'warm-sand'
  | 'forest-slate'
  | 'royal-ink'
  | 'carbon-amber';

export interface AppearanceSettings {
  themeId: ThemeId;
  logoUrl: string;
  brandName: string;
  spotlightEnabled: boolean;
  updatedAt?: Timestamp | null;
  updatedBy?: string;
}

export interface TemplateCodeFile {
  id: string;
  filename: string;
  code: string;
}

export interface TemplateItem {
  id: string;
  title: string;
  category: string;
  description: string;
  thumbnailUrl: string;
  guideHtml: string;
  files: TemplateCodeFile[];
  downloadUrl?: string;
  downloadLabel?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  createdBy?: string;
}

export interface TemplateInput {
  title: string;
  category: string;
  description: string;
  thumbnailUrl: string;
  guideHtml: string;
  files: TemplateCodeFile[];
  downloadUrl?: string;
  downloadLabel?: string;
}


