export interface AdminProject {
  id: number;
  slug: string;
  title: string;
  tagline: string;
  whyBuilt: string;
  whatItDoes: string;
  howBuilt: string;
  decisions: string;
  dependencies: string[];
  githubUrl: string;
  demoVideoUrl: string | null;
  sortOrder: number;
  isPublished: boolean;
}

export interface AdminExperience {
  id: number;
  role: string;
  organization: string;
  category: 'work' | 'responsibility';
  startDate: string;
  endDate: string;
  highlights: string[];
  sortOrder: number;
}

export type AdminToastKind = 'success' | 'error';

export type NotifyFn = (kind: AdminToastKind, message: string) => void;

export async function adminRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(url, {
    cache: 'no-store',
    ...options,
    credentials: 'include',
    headers: {
      'content-type': 'application/json',
      ...(options.headers ?? {}),
    },
  });

  const rawText = await response.text();
  let data: unknown = null;
  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const errMsg =
      data &&
      typeof data === 'object' &&
      'error' in data &&
      typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed (${response.status})`;
    throw new Error(errMsg);
  }

  return (data ?? {}) as T;
}

