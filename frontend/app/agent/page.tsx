import Link from "next/link";
import { ArrowLeft, ArrowUpRight, WandSparkles } from "lucide-react";

export default function AgentPage() {
  return <main className="agent-page">
    <header className="topbar"><Link className="brand" href="/" aria-label="Pippo home"><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 36 36"><path className="logo-back" d="M21 5.5h8a4.5 4.5 0 0 1 4.5 4.5v8a4.5 4.5 0 0 1-4.5 4.5h-2v5l-5-5h-1a4.5 4.5 0 0 1-4.5-4.5v-8A4.5 4.5 0 0 1 21 5.5Z"/><path className="logo-front" d="M7.5 9h11a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5h-6l-6 5v-5.5A5 5 0 0 1 2.5 22v-8a5 5 0 0 1 5-5Z"/><circle cx="10" cy="18" r="1.4"/><circle cx="15" cy="18" r="1.4"/><circle cx="20" cy="18" r="1.4"/></svg></span><span className="brand-word">pippo<span className="brand-period">.</span></span><span className="brand-beta">BETA</span></Link></header>
    <section className="agent-workspace">
      <Link href="/" className="agent-back"><ArrowLeft size={16}/> Back to conversations</Link>
      <div className="agent-hero-icon"><WandSparkles size={22}/></div>
      <p className="eyebrow">PIPPO AI</p>
      <h1>What can I help<br/>you take care of?</h1>
      <p className="agent-lede">A little help with the things you want to get done.</p>
      <form className="agent-prompt" action="/agent" method="get">
        <textarea name="task" rows={4} placeholder="Plan a catch-up, draft a note, or find a time…" aria-label="Tell Pippo what you need" />
        <button type="submit">Ask Pippo <ArrowUpRight size={16}/></button>
      </form>
      <p className="agent-privacy">Pippo will check with you before taking action.</p>
    </section>
  </main>;
}
