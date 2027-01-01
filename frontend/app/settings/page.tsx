import Link from "next/link";
import { ArrowLeft, Settings2 } from "lucide-react";

export default function SettingsPage() {
  return <main className="agent-page"><header className="topbar"><Link className="brand" href="/" aria-label="Pippo home"><span className="brand-mark"><i/><i/><span/></span><span className="brand-word">pippo<span className="brand-period">.</span></span></Link></header><section className="agent-workspace"><Link href="/" className="agent-back"><ArrowLeft size={16}/> Back to conversations</Link><div className="agent-hero-icon"><Settings2 size={22}/></div><p className="eyebrow">PIPPO</p><h1>Settings</h1><p className="agent-lede">Your workspace settings will live here.</p></section></main>;
}
