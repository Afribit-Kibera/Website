// The current public Afribit app release. Update this file (and the files on
// the download server) together when a new version ships.

export const APP_DOWNLOAD_BASE = 'https://clans.afribit.africa/download/os'

export const appRelease = {
  version: '1.0.0',
  versionCode: 10000,
  releasedOn: '2026-12-10',
  fileName: 'afribit-1.0.0-arm64.apk',
  sizeMb: 0,
  sha256: '',
  // SHA-256 fingerprint of the certificate every official Afribit APK is signed with.
  signer: '',
  minAndroid: 'Android 8.0 or newer',
  abi: '64-bit phones (arm64)',
  packageName: 'africa.afribit.os',
} as const

export const appDownloadUrl = `${APP_DOWNLOAD_BASE}/${appRelease.version}/${appRelease.fileName}`
export const appChecksumsUrl = `${APP_DOWNLOAD_BASE}/${appRelease.version}/SHA256SUMS`

export type ChannelStatus = 'available' | 'coming-soon' | 'later'

export const installChannels: {
  name: string
  note: string
  status: ChannelStatus
  href?: string
}[] = [
  {
    name: 'Direct download',
    note: 'The official APK from Afribit. Works on most Android phones.',
    status: 'available',
    href: appDownloadUrl,
  },
  {
    name: 'GitHub',
    note: 'The same APK, attached to our open-source release.',
    status: 'available',
    href: 'https://github.com/Afribit-Africa/afribit-app/releases/latest',
  },
  {
    name: 'Huawei AppGallery',
    note: 'For Huawei and Honor phones.',
    status: 'coming-soon',
  },
  {
    name: 'Samsung Galaxy Store',
    note: 'For Samsung Galaxy phones.',
    status: 'coming-soon',
  },
  {
    name: 'Xiaomi GetApps',
    note: 'For Xiaomi, Redmi and POCO phones.',
    status: 'coming-soon',
  },
  {
    name: 'Palm Store',
    note: 'For TECNO, Infinix and itel phones.',
    status: 'coming-soon',
  },
  {
    name: 'Google Play',
    note: 'We are completing the organisation checks Google asks for.',
    status: 'coming-soon',
  },
  {
    name: 'iPhone',
    note: 'The iPhone version follows after Android.',
    status: 'later',
  },
]
