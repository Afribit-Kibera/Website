// The current public Afribit app release. Update this file (and the files on
// the download server) together when a new version ships.

export const APP_DOWNLOAD_BASE = 'https://get.afribit.africa/os'

export const appRelease = {
  version: '1.1.0',
  versionCode: 10100,
  releasedOn: '2026-12-10',
  fileName: 'afribit-1.1.0-arm64.apk',
  sizeMb: 102,
  sha256: '2518825cab7a8fc39fcf2761ac0298399e102dba7e1aef85256d0cf901bbef25',
  // SHA-256 fingerprint of the certificate every official Afribit APK is signed with.
  signer: 'BE:1B:A3:33:E5:D4:CE:9F:98:0D:C1:07:E6:C7:1F:FB:48:94:60:C9:E8:F0:A6:6A:8A:00:DF:6A:E0:C4:19:92',
  minAndroid: 'Android 8.0 or newer',
  abi: '64-bit phones (arm64)',
  packageName: 'africa.afribit.os',
} as const

export const appDownloadUrl = `${APP_DOWNLOAD_BASE}/${appRelease.version}/${appRelease.fileName}`
export const appChecksumsUrl = `${APP_DOWNLOAD_BASE}/${appRelease.version}/SHA256SUMS`

export const appSourceUrl = 'https://github.com/Afribit-Africa/afribit-app/releases/latest'
