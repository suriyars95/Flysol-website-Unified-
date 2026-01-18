import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getFullMediaUrl(url: string) {
  if (!url) return "";
  if (url.startsWith('http')) return url;

  // Normalize slashes
  const normalizedUrl = url.replace(/\\/g, '/');
  const cleanUrl = normalizedUrl.startsWith('/') ? normalizedUrl : `/${normalizedUrl}`;

  // Return relative URL to let Vite proxy handle it
  return cleanUrl;
}
