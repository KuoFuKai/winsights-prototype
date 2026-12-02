import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import images from './images'
import '@fontsource-variable/inter'
import './styles.css'

const navigation = [
  ['/community', 'Community'], ['/research', 'Research'], ['/about', 'About Us'],
  ['/privacy', 'Trust & Privacy'], ['/researchers', 'For Researchers'], ['/contact', 'FAQ & Contact'],
] as const

function Button({ to, children, secondary = false, state }: { to?: string; children: ReactNode; secondary?: boolean; state?: 'hover' | 'active' | 'focus' }) {
  const className = secondary ? 'button secondary' : 'button'
  const label = <>{children}<span aria-hidden="true">↗</span></>
  return to ? <Link className={className} data-preview-state={state} to={to}>{label}</Link>
    : <button className={className} disabled>{label}</button>
}

function Brand({ inverse = false }: { inverse?: boolean }) {
  return <Link to="/" className={inverse ? 'brand brand-inverse' : 'brand'}><img className="brand-mark" src={`${import.meta.env.BASE_URL}brand/${inverse ? 'mark-dark' : 'mark'}.svg`} alt="" width="34" height="34" />Winsights</Link>
}

function Header() {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const { key } = useLocation()
  useEffect(() => setOpen(false), [key])
  return <header className="header"><div className="wrap header-inner"
    onKeyDown={event => { if (open && event.key === 'Escape') { setOpen(false); toggle.current?.focus() } }}>
    <Brand />
    <button ref={toggle} type="button" className="menu" aria-controls="site-nav" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
    <nav id="site-nav" className={open ? 'nav open' : 'nav'} aria-label="Main navigation">
      {navigation.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
      <Link className="sign-in" to="/contact?preview=signin">Sign in</Link>
      <Button to="/contact?preview=join">Join the community</Button>
    </nav>
  </div></header>
}

function Footer() {
  return <footer><div className="wrap footer-grid">
    <div><Brand inverse /><p>Unofficial educational design prototype created for Cornell Tech HCI & Design. Not affiliated with or operated by Winsights.</p><p>Connection Mark and wordmark are proposed.</p></div>
    <nav aria-label="Footer navigation">{navigation.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}</nav>
  </div></footer>
}

type ImageKey = keyof typeof images

function Photo({ asset, eager = false }: { asset: ImageKey; eager?: boolean }) {
  const [status, setStatus] = useState<'pending' | 'ready' | 'missing'>('pending')
  const [file, alt, label, illustrative] = images[asset]
  return <figure className={`photo photo-${asset}`} data-image-status={status} data-illustrative={illustrative || undefined}>
    {status !== 'missing' && <img src={`${import.meta.env.BASE_URL}images/${file}`} alt={alt}
      decoding="async" fetchPriority={eager ? 'high' : 'auto'} loading={eager ? 'eager' : 'lazy'}
      className={status === 'ready' ? 'loaded' : ''} onLoad={() => setStatus('ready')} onError={() => setStatus('missing')} />}
    {status !== 'ready' && <>
      <span className="photo-art" aria-hidden="true"><i /><i /><i /></span>
      <figcaption><span>{label}</span><small>Photo placeholder</small></figcaption>
    </>}
    {status === 'ready' && illustrative && <figcaption className="photo-credit">AI-generated illustrative image</figcaption>}
  </figure>
}

function Hero({ label, title, children, asset, actions }: { label: string; title: ReactNode; children: ReactNode; asset?: ImageKey; actions?: ReactNode }) {
  return <section className={asset === 'hero' ? 'hero home-hero' : 'hero'}><div className={`wrap ${asset ? 'split' : 'text-hero'}`}>
    <div><p className="eyebrow">{label}</p><h1>{title}</h1><p className="lead">{children}</p>{actions && <div className="actions">{actions}</div>}{asset === 'hero' && <p className="hero-note">Ages 18+ · Research is optional</p>}</div>
    {asset && <Photo key={asset} asset={asset} eager />}
  </div></section>
}

function Story({ title, label, asset, children, reverse = false }: { title: string; label: string; asset: ImageKey; children: ReactNode; reverse?: boolean }) {
  return <section className={`wrap section split story ${reverse ? 'reverse' : ''}`} data-reveal>
    <Photo key={asset} asset={asset} /><div><p className="eyebrow">{label}</p><h2>{title}</h2>{children}</div>
  </section>
}

type Item = readonly [string, string]

function Cards({ title, label, items, id }: { title: string; label: string; items: readonly Item[]; id?: string }) {
  return <section id={id} className="wrap section editorial-list" data-reveal><p className="eyebrow">{label}</p><h2>{title}</h2>
    <div className="cards">{items.map(([heading, body]) => <article key={heading}><h3>{heading}</h3><p>{body}</p></article>)}</div>
  </section>
}

const commitments = [
  ['Your data belongs to you', 'You choose whether to share information for research. Winsights does not sell personal data.'],
  ['Research has its own consent', 'Joining the community does not enroll you in a study. Each study requires separate consent.'],
  ['You can change your mind', 'Declining or withdrawing from a study does not affect community access.'],
  ['External results are grouped', 'Research results shared externally describe groups of at least five.'],
] as const

function PrivacyCommitments() {
  return <div className="tint"><Cards id="privacy-commitments" label="Trust & privacy" title="Your choices stay yours" items={commitments} /></div>
}

const consentSteps = [
  ['Explore the study', 'Read about its purpose and who can take part.'],
  ['Review what’s involved', 'See what the study asks you to share and how it will be used.'],
  ['Decide whether to consent', 'Give separate consent if you choose to join. A parent or guardian acts for a child.'],
  ['Take part from home', 'Complete the activities described in the study, such as surveys or movement videos.'],
  ['Revisit your decision', 'You can withdraw and keep your community access.'],
] as const

function Timeline() {
  return <section className="tint"><div className="wrap section" data-reveal>
    <p className="eyebrow">The consent journey</p><h2>Research is always your choice</h2>
    <ol className="timeline">{consentSteps.map(([title, body]) => <li key={title}><h3>{title}</h3><p>{body}</p></li>)}</ol>
  </div></section>
}

const dataSteps = [
  ['Post', 'What you post stays in your community unless you separately agree to research use.'],
  ['Say yes', 'Decide whether to give consent for that specific research effort.'],
  ['Coded', 'A coded copy goes to a secure research area.'],
  ['Studied', 'The research team studies the coded data. Names are kept apart from the data.'],
  ['Shared as groups', 'External results describe groups of at least five.'],
] as const

function DataJourney() {
  return <section className="data-journey" aria-labelledby="data-journey-title">
    <div className="wrap section" data-reveal>
      <p className="eyebrow">From a post to group results</p>
      <h2 id="data-journey-title">A post becomes research only if you say yes.</h2>
      <ol className="timeline">{dataSteps.map(([title, body]) => <li key={title}><h3>{title}</h3><p>{body}</p></li>)}</ol>
      <p className="journey-note">Decline or withdraw at any time and keep your community access.</p>
    </div>
  </section>
}

function CommunityCTA() {
  return <section className="wrap section" data-reveal><div className="cta">
    <div><p className="eyebrow">Winsights Community</p><h2>Find people who understand</h2><p>Community membership is for adults 18 and over.</p></div>
    <Button to="/contact?preview=join">Join the community</Button>
  </div></section>
}

function FounderStory({ summary = false }: { summary?: boolean }) {
  return <section className="founder-story" data-reveal>
    <div className="wrap section founder-layout">
      <div><p className="eyebrow">Founder story</p><h2>{summary ? 'The people behind Winsights' : 'The story behind Winsights.'}</h2></div>
      <div className="founder-copy">
        <p>Winsights centers the experiences families share with one another as they navigate life with a rare or complex condition.</p>
        {summary ? <Link className="text-link" to="/about">Read the founder story <span aria-hidden="true">↗</span></Link> :
          <p>The prototype shows how those daily observations can inform optional research and how families can decide what to share.</p>}
      </div>
    </div>
  </section>
}

function Home() {
  return <>
    <Hero label="Community and research" title={<>Where social <br className="desktop-break" />meets <em>science.</em></>} asset="hero" actions={<><Button to="/contact?preview=join">Join the community</Button><Button to="/research" secondary>Explore research</Button></>}>
      Connect with people who understand life with a rare or complex condition. Share what happens between visits and choose whether to take part in research from home.
    </Hero>
    <Story title="Life between clinic visits" label="Everyday life" asset="daily">
      <p>Day-to-day experiences matter. Winsights gives families a place to talk about what life is like between appointments and learn from others who understand.</p>
      <Link className="text-link" to="/community">Explore the community <span aria-hidden="true">↗</span></Link>
    </Story>
    <Cards id="capabilities" title="What you can do on Winsights" label="Explore Winsights" items={[
      ['Find people like you', 'Connect with adults and caregivers who share similar experiences.'],
      ['Share everyday life', 'Exchange stories and practical insights, and support one another.'],
      ['Take part in research', 'Explore optional studies you can participate in from home.'],
    ]} />
    <DataJourney />
    <FounderStory summary />
    <PrivacyCommitments />
    <section className="wrap section compact" data-reveal><h2>For researchers</h2><p>Learn how lived experience can inform patient-centered research.</p><Button to="/researchers" secondary>Explore researcher resources</Button></section>
    <CommunityCTA />
  </>
}

function Community() {
  return <>
    <Hero label="Community" title="Find people who understand." asset="community" actions={<Button to="/contact?preview=join">Join the community</Button>}>
      Winsights is a place for adults living with rare or complex conditions, parents, caregivers, and loved ones to connect with people navigating similar experiences.
    </Hero>
    <Cards label="What you can do" title="Share everyday life" items={[
      ['Make connections', 'Find people who can relate to your experiences.'],
      ['Talk about the day to day', 'Share the small routines and moments that shape life between clinic visits.'],
      ['Learn from each other', 'Exchange practical insights, ask questions, and offer support.'],
    ]} />
    <Story label="Membership" title="Community is open to adults 18 and over" asset="conversation">
      <p>Adults can join for the community alone. Research participation is optional and requires separate consent. Children can participate in studies through a parent or guardian.</p>
      <Link className="text-link" to="/privacy">Read about your privacy choices ↗</Link>
    </Story>
    <CommunityCTA />
  </>
}

function Research() {
  return <>
    <Hero label="Research" title="Take part in research from home." asset="research" actions={<Button to="/privacy" secondary>Review your privacy choices</Button>}>
      Choose whether to contribute to research that looks at what life is like between clinic visits.
    </Hero>
    <Story label="Current study" title="AP-4-HSP observational study" asset="movement">
      <p>This prototype illustrates an observational study that uses surveys and everyday movement videos to learn about AP-4-HSP. A parent or guardian acts on behalf of a child who takes part.</p>
      <p>Observational research looks at everyday experiences. Any drug trial would be separate and require its own consent.</p>
    </Story>
    <Timeline />
    <DataJourney />
    <section className="wrap section compact"><h2>Questions about taking part?</h2><Button to="/contact" secondary>Visit FAQ & Contact</Button></section>
  </>
}

function About() {
  return <>
    <Hero label="About Us" title="Families first.">
      Winsights brings community and optional research together around what families experience in everyday life.
    </Hero>
    <FounderStory />
    <Cards label="Mission and values" title="Make room for lived experience" items={[
      ['Put families first', 'Make space for people to connect, share, and support one another.'],
      ['Respect choice', 'Let members decide whether research is right for them.'],
      ['Value everyday experience', 'Pay attention to life between clinic visits.'],
    ]} />
  </>
}

function Privacy() {
  return <>
    <Hero label="Trust & Privacy" title="You decide what you share.">Members own their data and choose whether to share it for research.</Hero>
    <PrivacyCommitments />
    <DataJourney />
    <section className="wrap section compact"><h2>Taking part is a separate decision</h2>
      <p>Read the study information before deciding whether to give consent. You can decline or withdraw and continue to use the community.</p>
      <Button to="/research" secondary>See the consent journey</Button>
    </section>
  </>
}

function Researchers() {
  return <>
    <Hero label="For Researchers" title="Start with lived experience." asset="team" actions={<Button to="/contact">Visit FAQ & Contact</Button>}>
      What families experience between clinic visits can help shape research questions and study activities.
    </Hero>
    <Cards label="Patient-centered research" title="Design around people’s lives" items={[
      ['Ask relevant questions', 'Consider what matters to families and what a study can learn about their everyday experiences.'],
      ['Plan for rigor', 'Give families clear instructions. Use consistent procedures when collecting and reviewing study data.'],
      ['Engage patients and caregivers', 'Bring families in early, make participation practical, and return findings to the people who contributed.'],
    ]} />
    <section className="wrap section compact"><p className="eyebrow">Engagement goals</p><h2>PCORI foundational expectations</h2>
      <p>Winsights aspires to use PCORI’s foundational expectations for partnerships in research to guide patient-centered engagement.</p>
    </section>
  </>
}

const faq = [
  ['Who can join the community?', 'Community accounts are for adults aged 18 and over. A parent or guardian acts on behalf of a child who participates in research.'],
  ['Do I have to take part in research?', 'Research is optional and requires separate consent. You can use the community whether or not you take part.'],
  ['What happens to my community posts?', 'Posts stay in your community unless you separately consent to their use in a research effort. Research uses coded copies, and external results are shared in groups of at least five.'],
  ['Can I withdraw from research?', 'Yes. If you withdraw from a study, you keep access to the community.'],
  ['What does the AP-4-HSP study involve?', 'The observational study uses surveys and movement videos. Any future drug trial would be separate.'],
  ['How are research results shared?', 'External research results are shared in groups of at least five. Winsights does not sell personal data.'],
] as const

function FAQAccordion({ sample = false }: { sample?: boolean }) {
  return <div className="faq">{(sample ? faq.slice(0, 2) : faq).map(([question, answer], index) => <details key={question} open={sample && index === 0 ? true : undefined}><summary>{question}</summary><p>{answer}</p></details>)}</div>
}

function Contact() {
  const preview = new URLSearchParams(useLocation().search).get('preview')
  return <>
    <Hero label="FAQ & Contact" title="How can we help?">Find answers about membership, research participation, and privacy.</Hero>
    <div className="wrap section contact-grid">
      <section><h2>Frequently asked questions</h2><FAQAccordion /></section>
      <section className="contact-card"><h2>Contact</h2>
        {preview === 'join' && <p className="notice">Joining is a prototype-only action. This site does not register accounts.</p>}
        {preview === 'signin' && <p className="notice">Sign-in is a prototype-only action. This site does not accept credentials.</p>}
        <p>This prototype does not accept messages or collect personal health information.</p>
        <Link className="text-link" to="/privacy">Trust & Privacy ↗</Link>
      </section>
    </div>
  </>
}

const palette = [
  ['Action orange', '--action', '#C2410C', 'Action surfaces and links'],
  ['Brand orange', '--brand', '#EE6914', 'Decorative accent'],
  ['Soft sage', '--sage', '#DCE9DF', 'Community surfaces'],
  ['Soft blue', '--blue', '#DCEAF3', 'Research surfaces'],
  ['Warm yellow', '--yellow', '#F7E5B7', 'Founder story'],
  ['Deep teal', '--teal', '#285E61', 'Trust and data journey'],
  ['Cream', '--cream', '#FFF6EB', 'Warm backgrounds'],
  ['White', '--white', '#FFFFFF', 'Page and inverse text'],
  ['Ink', '--ink', '#1F2937', 'Headings and dark surfaces'],
  ['Muted ink', '--muted', '#4B5563', 'Body copy'],
  ['Warm border', '--border', '#EAD8C8', 'Dividers'],
  ['Keyboard focus', '--focus', '#24559A', 'Focus outlines'],
] as const

function StyleGuide() {
  return <>
    <Hero label="Internal reference" title="Winsights style guide">Visual patterns from the working website. Use these components to keep the family-first experience consistent.</Hero>
    <section className="wrap guide-section" id="guide-brand">
      <p className="eyebrow">Identity and color</p><h2>Brand foundations</h2>
      <div className="logo-samples"><div><Brand /></div><div className="logo-dark"><Brand inverse /></div><div className="guide-icon"><img src={`${import.meta.env.BASE_URL}brand/mark.svg`} width="48" height="48" alt="Connection Mark, icon-only variant" /></div></div>
      <p>The proposed Connection Mark uses two overlapping open forms and a shared center. Use the light and inverse lockups on their intended backgrounds. The icon can stand alone in compact contexts. Use deep ink on light tints and white on deep teal.</p>
      <ul className="swatches">{palette.map(([name, token, hex, use]) => <li key={token}><span style={{ background: `var(${token})` }} /><strong>{name}</strong><code>{hex}</code><small>{use}</small></li>)}</ul>
    </section>
    <section className="wrap guide-section" id="guide-type">
      <p className="eyebrow">Inter Variable</p><h2>Type and spacing</h2>
      <div className="type-samples">
        <div><small>Display · 44–80px</small><div className="hero guide-display"><p>Where social meets science.</p></div></div>
        <div><small>Section heading · 32–56px</small><h2>Life between clinic visits</h2></div>
        <div><small>Subheading · 21px</small><h3>Your choices stay yours</h3></div>
        <div><small>Body · 18px desktop, 16px mobile / 1.65</small><p>Research is optional. Each study has separate consent.</p></div>
      </div>
      <div className="spacing-samples" aria-label="Spacing examples">{[8, 16, 24, 32, 48, 64].map(size => <span key={size}><i style={{ width: size }} />{size}px</span>)}</div>
      <p>Build layouts on an 8px grid. Use 16px corners on image and editorial surfaces and 8px corners on buttons.</p>
    </section>
    <section className="wrap guide-section" id="guide-actions">
      <p className="eyebrow">Interaction</p><h2>Actions and links</h2>
      <div className="action-samples">{(['default', 'hover', 'active', 'focus', 'disabled'] as const).map(state => <div key={state}>
        <strong>{state}</strong>
        <Button to={state === 'disabled' ? undefined : '/community'} state={state === 'hover' || state === 'active' || state === 'focus' ? state : undefined}>Community</Button>
        <Button to={state === 'disabled' ? undefined : '/research'} secondary state={state === 'hover' || state === 'active' || state === 'focus' ? state : undefined}>Research</Button>
      </div>)}</div>
      <Link className="text-link" to="/privacy">Read the privacy commitments <span aria-hidden="true">↗</span></Link>
      <p>The shared header above demonstrates desktop navigation and collapses to a menu at smaller widths. Active links are underlined. Decorative arrows accompany readable link text.</p>
    </section>
    <div className="guide-section" id="guide-components">
      <Cards label="Content components" title="Editorial cards" items={[
        ['Make connections', 'Find people who can relate to your experiences.'],
        ['Share everyday life', 'Talk about the small routines and moments between clinic visits.'],
        ['Choose research', 'Explore studies you can take part in from home.']
      ]} />
      <section className="wrap"><h2>FAQ accordion</h2><FAQAccordion sample /></section>
    </div>
    <section className="wrap guide-section" id="guide-photo">
      <p className="eyebrow">Photography and accessibility</p><h2>Keep people in view</h2>
      <div className="split"><Photo asset="hero" /><div>
        <p>Keep important subjects and mobility equipment in frame. Label generated images as illustrative and use descriptive alt text.</p>
        <p>Keep focus visible, use clear names for controls, and support keyboard navigation and reduced motion.</p>
      </div></div>
    </section>
  </>
}

function App() {
  const { key, pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const previous = useRef(key)
  useLayoutEffect(() => {
    const title = navigation.find(([path]) => path === pathname)?.[1]
    document.title = title ? `${title} | Winsights` : pathname === '/style-guide' ? 'Style guide | Winsights' : pathname === '/' ? 'Winsights | Where social meets science' : 'Page unavailable | Winsights'
    if (previous.current !== key) {
      window.scrollTo(0, 0)
      main.current?.focus({ preventScroll: true })
      previous.current = key
    }
  }, [key, pathname])
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('revealed')
        observer.unobserve(entry.target)
      }
    }, { threshold: 0.12 })
    main.current?.querySelectorAll('[data-reveal]').forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [key])
  return <>
    <a className="skip" href="#main" onClick={() => main.current?.focus()}>Skip to content</a>
    <Header />
    <main id="main" data-route={pathname} ref={main} tabIndex={-1}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/style-guide" element={<StyleGuide />} />
        <Route path="/community" element={<Community />} />
        <Route path="/research" element={<Research />} />
        <Route path="/about" element={<About />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/researchers" element={<Researchers />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<Hero label="Winsights" title="Page unavailable" actions={<Button to="/">Go to homepage</Button>}>This address does not match a Winsights page.</Hero>} />
      </Routes>
    </main>
    <Footer />
  </>
}

const Router = import.meta.env.BASE_URL === '/' ? BrowserRouter : HashRouter
createRoot(document.getElementById('root')!).render(<Router><App /></Router>)




