import { useState } from 'react';
import { Activity, AppWindow, ArrowRight, BatteryMedium, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, Cloud, ContactRound, Eye, FileImage, Folder, Gamepad2, Globe, HelpCircle, Image, Info, LayoutDashboard, LockKeyhole, LogIn, Mail, Map, Menu, MessageCircle, Monitor, Navigation, Phone, Plus, RefreshCw, Settings, ShieldCheck, ShoppingBasket, Signal, Smartphone, UserRound, Video, Wrench } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CHECKOUT_URL } from '@/lib/subscription';
import { useTrackerAccount } from '@/hooks/use-tracker-account';
import { AccountPanel } from './account-panel';
import { AddPhonePanel } from './add-phone-panel';

type Feature = { name: string; icon: LucideIcon; count: string; tone: string };
const features: Feature[] = [
  { name: 'SMS', icon: Mail, count: '0', tone: 'sky' },
  { name: 'MMS', icon: FileImage, count: '7', tone: 'rose' },
  { name: 'Calls', icon: Phone, count: '5', tone: 'teal' },
  { name: 'Locations', icon: Map, count: '6', tone: 'violet' },
  { name: 'Pictures', icon: Image, count: '1', tone: 'yellow' },
  { name: 'Apps', icon: Gamepad2, count: '10', tone: 'coral' },
  { name: 'Calendar', icon: CalendarDays, count: '6', tone: 'aqua' },
  { name: 'Contacts', icon: ContactRound, count: '1', tone: 'blue' },
  { name: 'Site Web', icon: Globe, count: '3', tone: 'green' },
  { name: 'Screenshot', icon: Monitor, count: '0', tone: 'orange' },
  { name: 'Instant messaging', icon: MessageCircle, count: '4', tone: 'cyan' },
  { name: 'File Explorer', icon: Folder, count: '8', tone: 'steel' },
];
const navigation: { name: string; icon: LucideIcon; expandable?: boolean }[] = [
  { name: 'Calls', icon: Phone, expandable: true }, { name: 'Locations', icon: Map, expandable: true },
  { name: 'Pictures', icon: Image }, { name: 'Apps', icon: Gamepad2 }, { name: 'Calendar', icon: CalendarDays },
  { name: 'Contacts', icon: ContactRound }, { name: 'Site Web', icon: Globe, expandable: true },
  { name: 'Screenshot', icon: Monitor }, { name: 'Instant messaging (ROOT)', icon: Eye, expandable: true },
  { name: 'Instant messaging', icon: Eye, expandable: true }, { name: 'Remote control', icon: Cloud },
  { name: 'Live viewing', icon: Video }, { name: 'File Explorer', icon: Folder },
  { name: 'Schedule restriction', icon: LockKeyhole }, { name: 'SMS Commands', icon: Navigation },
];
const plans = ['Monthly', 'Quarterly', 'Yearly'];

export function TrackerDashboard() {
  const account = useTrackerAccount();
  const [sidebar, setSidebar] = useState(false);
  const [dialog, setDialog] = useState<string | null>(null);
  const [plan, setPlan] = useState('Monthly');
  const [notice, setNotice] = useState('');
  const [refreshed, setRefreshed] = useState(false);
  const [deviceMenu, setDeviceMenu] = useState(false);
  const open = (name: string) => { setDialog(name); setSidebar(false); setNotice(''); };
  return (
    <div className="tracker-app">
      <header className="topbar">
        <div className="brand"><Smartphone aria-hidden="true" /><span>Mobile<span className="brand-light">Tracker</span><em>free</em></span></div>
        <Button className="menu-button top-icon" variant="ghost" size="icon" title="Toggle navigation" aria-label="Toggle navigation" onClick={() => setSidebar(!sidebar)}><Menu /></Button>
        <div className="topbar-actions">
          <Button className="device-selector" variant="ghost" onClick={() => setDeviceMenu(!deviceMenu)}><Smartphone /> <span>John Doe</span><ChevronDown /></Button>
          <Button className="top-icon" variant="ghost" size="icon" title="My account" aria-label="My account" onClick={() => open('My account')}><UserRound /></Button>
          <Button className="top-icon" variant="ghost" size="icon" title="Settings" aria-label="Settings" onClick={() => open('Settings')}><Settings /></Button>
          <Button className="top-icon" variant="ghost" size="icon" title="Subscription plans" aria-label="Subscription plans" onClick={() => open('Subscription plans')}><ShoppingBasket /></Button>
          <Button className="top-icon extra-tool" variant="ghost" size="icon" title="Device setup" aria-label="Device setup" onClick={() => open('Device setup')}><Wrench /></Button>
          <Button className="top-icon" variant="ghost" size="icon" title="Sign in" aria-label="Sign in" onClick={() => open('Sign in')}><LogIn /></Button>
        </div>
        {deviceMenu && <div className="device-dropdown"><span className="small-label">YOUR DEVICES</span><div><Smartphone size={17} /> John Doe <span className="demo-chip">DEMO</span></div><Button variant="ghost" onClick={() => {setDeviceMenu(false); open('Add a phone');}}><Plus /> Add a phone</Button></div>}
      </header>
      <aside className={`sidebar ${sidebar ? 'is-open' : ''}`}>
        <nav aria-label="Device navigation">{navigation.map(({ name, icon: Icon, expandable }) => <Button key={name} variant="ghost" className="nav-item" onClick={() => open(name)}><Icon /><span>{name}</span>{expandable && <ChevronLeft className="nav-chevron" />}</Button>)}</nav>
        <div className="sidebar-bottom"><ShieldCheck /><div>Consent-based monitoring<span>Your devices. Your permission.</span></div></div>
      </aside>
      {sidebar && <div className="sidebar-scrim" onClick={() => setSidebar(false)} />}
      <main className="workspace">
        <div className="preview-notice"><div><span className="preview-dot" /><strong>Demo dashboard</strong><span className="notice-detail">Sample data · No phone is connected</span></div><Button variant="link" onClick={() => open(account.user ? 'My account' : 'Create your account')}>{account.user ? (account.account.data?.profile.display_name || 'My account') : 'Create your account'} <ArrowRight /></Button></div>
        <section className="device-summary" aria-label="Device overview">
          <div className="device-heading"><div><h1><Smartphone /> John Doe <span className="demo-chip">DEMO DEVICE</span></h1><p>{refreshed ? 'Sample data refreshed · No live device connected' : '2020/12/18 12:43:07'}</p></div><div className="summary-actions"><Button variant="outline" size="icon" className="info-action" title="Device information" aria-label="Device information" onClick={() => open('Device information')}><Info /></Button><Button variant="outline" size="icon" className="refresh-action" title="Refresh dashboard" aria-label="Refresh dashboard" onClick={() => {setRefreshed(true); setNotice('Demo data refreshed. Connect a device for live updates.');}}><RefreshCw /></Button></div></div>
          <div className="status-grid">
            <div className="status-block online-block"><Signal className="status-icon" strokeWidth={2.8} /><div><span>Online status</span><Check size={19} strokeWidth={3} /></div></div>
            <div className="status-block battery-block"><BatteryMedium className="status-icon" strokeWidth={1.6} /><div><span>Battery</span><strong>50 %</strong></div></div>
            <Button className="status-block location-block" onClick={() => open('Locations')}><div className="location-main"><Map strokeWidth={1.4} /><div><h2>Location</h2><p>Chicago, Illinois, Etats-Unis</p></div></div><div className="location-meta"><span>Last location</span><span>2020/12/18 12:38:02</span></div></Button>
          </div>
        </section>
        <div className="section-title"><h2>Dashboard</h2><div className="dashboard-tools"><span>Device overview</span><Button variant="outline" size="sm" onClick={() => open('Add a phone')}><Plus /> Add a phone</Button></div></div>
        <section className="feature-grid" aria-label="Dashboard features">{features.map(({name, icon: Icon, count, tone}) => <Button key={name} className={`feature-tile tile-${tone}`} onClick={() => open(name)}><Icon className="tile-icon" strokeWidth={1.5} /><span className="tile-value">{count}<span>{name.toUpperCase()}</span></span><ChevronRight className="tile-arrow" /></Button>)}</section>
        <div className="lower-grid">
          <section className="activity-section"><div className="subsection-heading"><h3><Activity /> Recent activity</h3><span className="demo-chip">SAMPLE DATA</span></div><div className="activity-row"><span className="activity-symbol"><Map /></span><div><strong>Location updated</strong><p>Chicago, Illinois, Etats-Unis</p></div><time>12:38</time></div><div className="activity-row"><span className="activity-symbol"><Phone /></span><div><strong>Incoming call</strong><p>Demo device · John Doe</p></div><time>12:32</time></div><div className="activity-row"><span className="activity-symbol"><BatteryMedium /></span><div><strong>Device status updated</strong><p>Battery level at 50%</p></div><time>12:30</time></div></section>
          <section className="setup-section"><div className="subsection-heading"><h3><Smartphone /> Connect your phone</h3><ShieldCheck /></div><ol><li><span>1</span>Create your account</li><li><span>2</span>Activate a subscription</li><li><span>3</span>Pair your device with permission</li></ol><Button variant="outline" onClick={() => open('Create your account')}>Get started <ArrowRight /></Button></section>
        </div>
        <footer><span>MobileTracker <span className="footer-separator">/</span> Device dashboard</span><Button variant="link" onClick={() => open('Privacy & consent')}><ShieldCheck /> Privacy & consent</Button><Button variant="link" onClick={() => open('Help center')}><HelpCircle /> Help center</Button></footer>
      </main>
      {notice && <div className="app-notice" role="status"><Info size={17} />{notice}<Button variant="ghost" size="sm" onClick={() => setNotice('')}>Dismiss</Button></div>}
      <Dialog open={dialog !== null} onOpenChange={value => { if (!value) setDialog(null); }}><DialogContent className={dialog === 'Subscription plans' ? 'plans-dialog' : 'tracker-dialog'}><DialogHeader><DialogTitle>{dialog}</DialogTitle><DialogDescription>{dialog === 'Subscription plans' ? 'Choose your billing period. Final pricing and available plans are confirmed by Eventry.' : 'MobileTracker · Consent-based device monitoring'}</DialogDescription></DialogHeader>
        {dialog === 'Subscription plans' ? <><div className="plan-options">{plans.map(name => <label key={name} className={`plan-option ${plan === name ? 'selected' : ''}`}><input type="radio" name="plan" value={name} checked={plan === name} onChange={() => setPlan(name)} /><strong>{name}</strong><span>Phone tracking subscription</span>{plan === name && <Check size={18} />}</label>)}</div><div className="checkout-summary"><ShieldCheck /><p>Payment is completed on Eventry. Access remains locked until your account and payment are verified. Select your billing period again at checkout if requested.</p></div><Button asChild size="lg"><a href={CHECKOUT_URL}>Pay now <ArrowRight /></a></Button></>
        : dialog === 'Create your account' || dialog === 'Sign in' || dialog === 'My account' ? <AccountPanel account={account} initialSignIn={dialog === 'Sign in'} onSubscribe={() => open('Subscription plans')} />
        : dialog === 'Add a phone' || dialog === 'Device setup' ? <AddPhonePanel account={account} onAccount={() => open('Create your account')} onSubscribe={() => open('Subscription plans')} />
        : dialog === 'Privacy & consent' ? <div className="dialog-body"><ShieldCheck className="dialog-illustration" /><h3>Permission is always required</h3><p>Only enroll your own phone or a device whose owner has explicitly agreed. Monitoring must remain visible, and the owner must be able to withdraw consent.</p><p>No device data is collected in this demo. Private messages, cameras, and microphones cannot be accessed through a phone number.</p></div>
        : dialog === 'Device information' ? <dl className="device-details"><div><dt>Device name</dt><dd>John Doe</dd></div><div><dt>Connection</dt><dd>Demo — not connected</dd></div><div><dt>Location</dt><dd>Chicago (sample)</dd></div><div><dt>Battery</dt><dd>50% (sample)</dd></div><div><dt>Subscription</dt><dd>Not verified</dd></div></dl>
        : dialog === 'Settings' ? <div className="dialog-body"><Settings className="dialog-illustration" /><h3>Account & device settings</h3><div className="settings-row"><span>Account</span><Button variant="outline" onClick={() => open('My account')}>Manage account</Button></div><div className="settings-row"><span>Subscription</span><Button variant="outline" onClick={() => open('Subscription plans')}>View plans</Button></div><div className="settings-row"><span>Devices</span><Button variant="outline" onClick={() => open('Device setup')}>Device setup</Button></div></div>
        : dialog === 'Help center' ? <div className="dialog-body"><HelpCircle className="dialog-illustration" /><h3>Getting connected</h3><p>Account → verified subscription → authorized device pairing. Device permissions determine which data is available.</p><Button variant="outline" onClick={() => open('Device setup')}>Device setup <ArrowRight /></Button><Button variant="link" onClick={() => open('Privacy & consent')}>Privacy & consent</Button></div>
        : <div className="dialog-body"><LockKeyhole className="dialog-illustration" /><h3>{dialog} requires a connected device</h3><p>This dashboard contains sample data only. Your own data stays unavailable until you sign in, verify your subscription, and pair an authorized phone.</p>{['Remote control','Live viewing','Instant messaging (ROOT)','Screenshot'].includes(dialog ?? '') && <div className="inline-note"><ShieldCheck /> This capability is not connected. No remote capture or private-data access is performed.</div>}<Button onClick={() => open('Create your account')}>Create your account <ArrowRight /></Button><Button variant="outline" onClick={() => open('Subscription plans')}>View plans</Button></div>}
      </DialogContent></Dialog>
    </div>
  );
}
