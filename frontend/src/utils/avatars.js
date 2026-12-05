export const DEFAULT_AVATAR_PRESETS = [
  { id: 'avatars/avatar_1.jpg', label: 'Classic' },
  { id: 'avatars/avatar_2.jpg', label: 'Sketch' },
  { id: 'avatars/avatar_3.jpg', label: 'Sunny' },
  { id: 'avatars/avatar_4.jpg', label: 'Warm' },
  { id: 'avatars/avatar_5.jpg', label: 'Olive' },
  { id: 'avatars/avatar_6.jpg', label: 'Botanist' },
];

export const FALLBACK_AVATAR_PATH = DEFAULT_AVATAR_PRESETS[0].id;

export function isPresetAvatar(url) {
  if (!url || typeof url !== 'string') return false;
  return DEFAULT_AVATAR_PRESETS.some((preset) => preset.id === url);
}

export function resolveAvatarSrc(avatarUrl) {
  const raw = (avatarUrl || '').trim();
  if (!raw) {
    return `${import.meta.env.BASE_URL}${FALLBACK_AVATAR_PATH}`;
  }
  if (raw.startsWith('data:') || /^https?:\/\//i.test(raw)) {
    return raw;
  }
  return `${import.meta.env.BASE_URL}${raw.replace(/^\/+/, '')}`;
}
