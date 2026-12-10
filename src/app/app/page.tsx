import Image from 'next/image'
import Link from 'next/link'
import QRCode from 'qrcode'
import {
  ArrowDown,
  BadgeCheck,
  Download,
  Languages,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Store,
  Code2,
  Wallet,
  Wifi,
} from 'lucide-react'
import { Container } from '@/components/layout/container'
import { Button } from '@/components/ui/button'
import { Reveal } from '@/components/builders/builder-reveal'
import { StructuredData } from '@/components/seo/structured-data'
import { AppHeroMotion } from '@/components/app/app-hero-motion'
import { AppStory, type StoryStep } from '@/components/app/app-story'
import { CopyValue } from '@/components/app/copy-value'
import { PhoneFrame } from '@/components/app/phone-frame'
import { appChecksumsUrl, appDownloadUrl, appRelease, appSourceUrl } from '@/lib/app-release'
import { generateMetadata, getBreadcrumbSchema, SITE_URL } from '@/lib/metadata'
import { cn } from '@/lib/utils'

export const metadata = generateMetadata({
  title: 'Get the Afribit App',
  description:
    'Afribit is one app for your money, your messages and your community Wi-Fi. A Bitcoin wallet, Chat that works on the Afribit Mesh, and internet passes, built in Kibera. Download the Android app.',
  path: '/app',
  image: '/app/og-app.jpg',
  keywords: ['Afribit app', 'Afribit OS', 'Bitcoin wallet Kenya', 'Afribit Mesh', 'community Wi-Fi Kibera', 'Lightning wallet', 'M-Pesa Bitcoin', 'APK download'],
})

const pillars = [
  {
    icon: Wallet,
    title: 'Wallet',
    copy: 'Send, receive and scan to pay in bitcoin over Lightning. Buy bitcoin with M-Pesa. Your keys stay on your phone.',
  },
  {
    icon: MessageCircle,
    title: 'Chat',
    copy: 'Private messages with your neighbours on the Afribit Mesh, even when the wider internet is down.',
  },
  {
    icon: Wifi,
    title: 'Connect',
    copy: 'Find the Afribit Mesh, buy an internet pass with M-Pesa or your wallet, and see your passes in one place.',
  },
]

const steps: StoryStep[] = [
  {
    kicker: 'Start',
    title: 'No ID card. No email. Just a name you choose.',
    copy: 'Afribit does not ask for your legal identity. Pick a nickname and you are in. Each app inside keeps its own space and its own data.',
    image: '/app/screens/welcome.webp',
    alt: 'The Afribit welcome screen: your community apps, money and network in one place.',
  },
  {
    kicker: 'Be yourself',
    title: 'Pick a character, not a profile photo.',
    copy: 'Choose from more than twenty characters from the neighbourhood: a rider, a market trader, a coder, a DJ. Moving or still, your choice.',
    image: '/app/screens/character.webp',
    alt: 'The character picker with Trendsetter, Rider, Market trader, Coder, DJ and Footballer.',
  },
  {
    kicker: 'Your home',
    title: 'Everything in one place.',
    copy: 'Wallet, Chat, MicroTasks and Afribit Fund sit on one home screen. Each app tells you what it needs, like the Mesh or a sign-in.',
    image: '/app/screens/home.webp',
    alt: 'The Afribit home screen greeting Amani, with Wallet, Chat, MicroTasks, Afribit Fund and Afribit AI.',
  },
  {
    kicker: 'Money',
    title: 'A Bitcoin wallet that speaks M-Pesa.',
    copy: 'Scan a QR code to pay a merchant, receive from anyone, and top up with M-Pesa. Hide your balance with one tap when you need privacy.',
    image: '/app/screens/wallet.webp',
    alt: 'The Afribit Pay wallet with Send, Scan and Receive buttons and Buy bitcoin with M-Pesa.',
  },
  {
    kicker: 'Network',
    title: 'It knows a real Mesh hotspot from a fake one.',
    copy: 'Afribit never trusts the Wi-Fi name by itself. A real Afribit Mesh hotspot proves who it is with a signed answer, so community apps like Chat only open on the real network.',
    image: '/app/screens/connect.webp',
    alt: 'The Connect screen explaining how Afribit checks a Mesh hotspot, with internet passes.',
  },
  {
    kicker: 'Lugha',
    title: 'Kiswahili or English.',
    copy: 'Switch languages any time from your profile. Larger text and screen readers are supported too.',
    image: '/app/screens/kiswahili.webp',
    alt: 'The Afribit home screen in Kiswahili.',
  },
]

const characters = [
  ['mtindo', 'Trendsetter'],
  ['boda', 'Rider'],
  ['mama-mboga', 'Market trader'],
  ['coder', 'Coder'],
  ['dj', 'DJ'],
  ['baller', 'Footballer'],
  ['mzee', 'Elder'],
  ['mkulima', 'Farmer'],
  ['kinyozi', 'Barber'],
  ['nurse', 'Nurse'],
  ['student', 'Student'],
  ['biashara', 'Entrepreneur'],
] as const

const installSteps = [
  {
    title: 'Download the APK',
    copy: `Tap the download button on your Android phone. The file is about ${appRelease.sizeMb} MB, so use Wi-Fi or the Afribit Mesh if you can.`,
  },
  {
    title: 'Allow the install',
    copy: 'Android will ask if your browser may install apps. Choose Settings, turn on “Allow from this source”, then go back.',
  },
  {
    title: 'Open and install',
    copy: 'Open the downloaded file and tap Install. Afribit appears on your home screen.',
  },
  {
    title: 'Tested the preview?',
    copy: 'Afribit installs next to “Afribit Preview”. If you made a wallet in the preview, write down its recovery words before you remove the preview.',
  },
]

const faqs = [
  {
    q: 'Is the APK safe to install?',
    a: 'Only download Afribit from this page or the app stores listed here. Every official build is signed with the same Afribit key, and we publish the file checksum so you can check the file you downloaded is the one we built.',
  },
  {
    q: 'Do I need internet?',
    a: 'The Wallet and Afribit Fund need internet. Chat and other community apps run on the Afribit Mesh, so they keep working when the wider internet is down.',
  },
  {
    q: 'Which phones does it work on?',
    a: `${appRelease.minAndroid}, on ${appRelease.abi}. Most Android phones sold in the last five years qualify. Support for older 32-bit phones is on the way.`,
  },
  {
    q: 'How do I get updates?',
    a: 'Each new version is published on this page with its notes and checksum. Download it and install it over the old one: your identity, wallet and chats stay on your phone.',
  },
  {
    q: 'What does it cost?',
    a: 'The app is free. Internet passes on the Afribit Mesh are paid with M-Pesa or bitcoin.',
  },
]

const GOOGLE_PLAY_PATH =
  'M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z'
const APPLE_PATH =
  'M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701'

function StoreSoon({ name, store, path }: { name: string; store: string; path: string }) {
  return (
    <div className="app-store-soon" aria-label={`${name}: coming soon`}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={path} />
      </svg>
      <span>
        <small>{store}</small>
        <strong>{name}</strong>
      </span>
      <em>Coming soon</em>
    </div>
  )
}

export default async function AppPage() {
  const qr = await QRCode.toString(appDownloadUrl, {
    type: 'svg',
    margin: 1,
    errorCorrectionLevel: 'M',
    color: { dark: '#070807', light: '#f4f5f0' },
  })
  const hasChecksum = appRelease.sha256.length === 64

  return (
    <div className="app-space">
      <StructuredData
        data={getBreadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Afribit App', url: '/app' },
        ])}
      />
      <StructuredData
        data={{
          '@context': 'https://schema.org',
          '@type': 'MobileApplication',
          name: 'Afribit',
          operatingSystem: 'Android',
          applicationCategory: 'FinanceApplication',
          softwareVersion: appRelease.version,
          url: `${SITE_URL}/app`,
          downloadUrl: appDownloadUrl,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'KES' },
          publisher: { '@type': 'Organization', name: 'Afribit Africa', url: SITE_URL },
        }}
      />

      <AppHeroMotion>
        <section className="app-hero" aria-labelledby="app-title">
          <div className="app-hero-glow" aria-hidden="true" />
          <Container className="app-hero-inner">
            <div className="app-hero-copy">
              <span className="app-kicker" data-app-enter>
                <Smartphone size={15} /> Afribit for Android · Version {appRelease.version}
              </span>
              <h1 id="app-title" data-app-enter>
                Your community,
                <br />
                in one app<span className="app-period">.</span>
              </h1>
              <p className="app-lede" data-app-enter>
                A Bitcoin wallet, Chat that works on the Afribit Mesh, and community Wi-Fi passes. Built in Kibera for real phones, real budgets and days when the internet goes down.
              </p>
              <div className="app-hero-actions" data-app-enter>
                <Button asChild size="xl">
                  <a href={appDownloadUrl} download>
                    <Download className="size-5" /> Download for Android
                  </a>
                </Button>
                <Button asChild size="xl" variant="outline">
                  <a href="#install">
                    How to install <ArrowDown className="size-4" />
                  </a>
                </Button>
              </div>
              <ul className="app-hero-facts" data-app-enter>
                <li>Free</li>
                <li>{appRelease.minAndroid}</li>
                {appRelease.sizeMb > 0 ? <li>{appRelease.sizeMb} MB</li> : null}
                <li>Kiswahili &amp; English</li>
              </ul>
            </div>

            <div className="app-hero-visual">
              <div className="app-hero-tilt" data-app-tilt>
                <div data-app-phone>
                  <PhoneFrame
                    src="/app/screens/home.webp"
                    alt="The Afribit home screen with Wallet, Chat, MicroTasks and Afribit Fund."
                    priority
                    className="app-hero-phone"
                    sizes="(min-width: 1024px) 340px, 72vw"
                  />
                </div>
              </div>
              {(['boda', 'mama-mboga', 'coder'] as const).map((id, index) => (
                <Image
                  key={id}
                  src={`/app/characters/${id}.webp`}
                  alt=""
                  aria-hidden="true"
                  width={112}
                  height={112}
                  unoptimized
                  className={cn('app-hero-character', `app-hero-character-${index + 1}`)}
                />
              ))}
            </div>
          </Container>
        </section>
      </AppHeroMotion>

      <section className="app-section" aria-labelledby="inside-title">
        <Container>
          <Reveal className="app-section-head">
            <span className="app-kicker">What is inside</span>
            <h2 id="inside-title">Three things your neighbourhood runs on.</h2>
          </Reveal>
          <div className="app-pillars">
            {pillars.map((pillar, index) => (
              <Reveal key={pillar.title} delay={index * 0.08} className="app-pillar">
                <pillar.icon className="app-pillar-icon" />
                <h3>{pillar.title}</h3>
                <p>{pillar.copy}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="app-section app-section-story" aria-labelledby="tour-title">
        <Container>
          <Reveal className="app-section-head">
            <span className="app-kicker">A quick tour</span>
            <h2 id="tour-title">Scroll through the app.</h2>
          </Reveal>
          <AppStory steps={steps} />
        </Container>
      </section>

      <section className="app-section app-characters" aria-labelledby="characters-title">
        <Container>
          <Reveal className="app-section-head">
            <span className="app-kicker">Characters</span>
            <h2 id="characters-title">Made to look like the people you know.</h2>
            <p>Your character shows on your profile and in Chat, so you never have to share a photo of your face.</p>
          </Reveal>
        </Container>
        <div className="app-character-track" aria-label="Some of the Afribit characters">
          <ul className="app-character-row">
            {[...characters, ...characters].map(([id, label], index) => (
              <li key={`${id}-${index}`} aria-hidden={index >= characters.length}>
                <Image src={`/app/characters/${id}.webp`} alt={label} width={128} height={128} unoptimized loading="lazy" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="install" className="app-section" aria-labelledby="install-title">
        <Container>
          <Reveal className="app-section-head">
            <span className="app-kicker">
              <Store size={15} /> Install
            </span>
            <h2 id="install-title">Get Afribit on your phone.</h2>
            <p>Download the APK straight from Afribit. Google Play and the App Store are coming soon.</p>
          </Reveal>

          <div className="app-install">
            <Reveal className="app-download-card">
              <div className="app-download-main">
                <span className="app-badge app-badge-live">
                  <BadgeCheck size={14} /> Official download
                </span>
                <h3>Afribit {appRelease.version} for Android</h3>
                <p>
                  Released {new Date(appRelease.releasedOn).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}.{' '}
                  {appRelease.minAndroid}, {appRelease.abi}.
                </p>
                <Button asChild size="lg">
                  <a href={appDownloadUrl} download>
                    <Download className="size-5" /> Download APK{appRelease.sizeMb > 0 ? ` (${appRelease.sizeMb} MB)` : ''}
                  </a>
                </Button>
                {hasChecksum ? (
                  <div className="app-hash">
                    <span className="app-mono">SHA-256</span>
                    <code>{appRelease.sha256}</code>
                    <CopyValue value={appRelease.sha256} label="SHA-256 checksum" />
                  </div>
                ) : null}
                {appRelease.signer ? (
                  <div className="app-hash">
                    <span className="app-mono">Signing certificate</span>
                    <code>{appRelease.signer}</code>
                  </div>
                ) : null}
                <div className="app-links">
                  <a className="app-text-link" href={appChecksumsUrl}>
                    <ShieldCheck size={15} /> Checksums file
                  </a>
                  <a className="app-text-link" href={appSourceUrl}>
                    <Code2 size={15} /> Source code on GitHub
                  </a>
                </div>
              </div>
              <div className="app-qr">
                <div className="app-qr-code" dangerouslySetInnerHTML={{ __html: qr }} />
                <span>On a computer? Scan this with your phone to download.</span>
              </div>
            </Reveal>

            <Reveal className="app-stores" delay={0.08}>
              <StoreSoon name="Google Play" store="Get it on" path={GOOGLE_PLAY_PATH} />
              <StoreSoon name="App Store" store="Download on the" path={APPLE_PATH} />
            </Reveal>
          </div>

          <Reveal className="app-steps-wrap">
            <h3 className="app-steps-title">Installing the APK, step by step</h3>
            <ol className="app-steps">
              {installSteps.map((step, index) => (
                <li key={step.title}>
                  <span className="app-step-number">{index + 1}</span>
                  <div>
                    <h4>{step.title}</h4>
                    <p>{step.copy}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </Container>
      </section>

      <section className="app-section" aria-labelledby="faq-title">
        <Container className="app-faq-wrap">
          <Reveal className="app-section-head">
            <span className="app-kicker">
              <Languages size={15} /> Questions
            </span>
            <h2 id="faq-title">Good to know.</h2>
          </Reveal>
          <div className="app-faq">
            {faqs.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
          <p className="app-help">
            Need help installing? <Link href="/contact">Contact us</Link> and we will walk you through it.
          </p>
        </Container>
      </section>
    </div>
  )
}
