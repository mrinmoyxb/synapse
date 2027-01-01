"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, Bell, CheckCheck, CircleHelp, Command, Ellipsis, Home as HomeIcon, ImagePlus, MoreHorizontal, Moon, Paperclip, Plus, Search, Send, Settings2, Smile, Sun, X, WandSparkles } from "lucide-react";

type Message = { id: number; from: "me" | "them"; text: string; time: string; reaction?: string; attachment?: string };
type Chat = { id: string; name: string; handle: string; avatar: string; color: string; preview: string; time: string; unread: number; online: boolean; category: "messages" | "groups" | "archive"; messages: Message[] };
const pictures = {
  maya: "photo-1534528741775-53994a69daeb", leo: "photo-1500648767791-00dcc994a43e", nina: "photo-1531123897727-8f129e1688ce", theo: "photo-1506794778202-cad84cf45f1d", ari: "photo-1508214751196-bcfd4ca60f91", crew: "photo-1529156069898-49953e39b3ac", sam: "photo-1517841905240-472988babdf9", alex: "photo-1507003211169-0a1dd7228f2d",
};
const avatar = (id: keyof typeof pictures) => `https://images.unsplash.com/${pictures[id]}?auto=format&fit=crop&w=112&h=112&q=75`;
const starter: Chat[] = [
  { id: "maya", name: "Maya Chen", handle: "maya.chen", avatar: avatar("maya"), color: "lavender", preview: "Okay, but the little blue ones are so cute 🫐", time: "now", unread: 2, online: true, category: "messages", messages: [
    { id: 1, from: "them", text: "Good morning! ☀️ I found that little ceramics place we talked about.", time: "10:32" },
    { id: 2, from: "me", text: "No way! The one with the really wonky little vases?", time: "10:33" },
    { id: 3, from: "them", text: "That’s the one. They’re doing a tiny workshop on Sunday if you’re free?", time: "10:34" },
    { id: 4, from: "me", text: "Already moved a few things around. I’m in 🫶", time: "10:36", reaction: "🫶 1" },
    { id: 5, from: "them", text: "Okay, but the little blue ones are so cute 🫐", time: "10:41" },
  ] },
  { id: "leo", name: "Leo Martin", handle: "leomartin", avatar: avatar("leo"), color: "sand", preview: "Sent you the playlist 🎧", time: "9:42", unread: 0, online: true, category: "messages", messages: [ { id: 11, from: "them", text: "Sunday morning playlist is ready 🎧", time: "9:38" }, { id: 12, from: "them", text: "Sent you the playlist 🎧", time: "9:42" } ] },
  { id: "nina", name: "Nina Park", handle: "ninapark", avatar: avatar("nina"), color: "blue", preview: "You have to try the pistachio one", time: "8:19", unread: 0, online: true, category: "messages", messages: [ { id: 21, from: "me", text: "Found our new coffee spot ☕", time: "8:14" }, { id: 22, from: "them", text: "You have to try the pistachio one", time: "8:19" } ] },
  { id: "theo", name: "Theo Brooks", handle: "theobrooks", avatar: avatar("theo"), color: "rose", preview: "hahaha same, honestly", time: "Yesterday", unread: 0, online: false, category: "messages", messages: [ { id: 31, from: "them", text: "hahaha same, honestly", time: "16:21" } ] },
  { id: "sunday", name: "the sunday club", handle: "4 people", avatar: avatar("crew"), color: "green", preview: "Ari: I’ll bring the speaker!", time: "Yesterday", unread: 3, online: false, category: "groups", messages: [ { id: 41, from: "them", text: "Ari: I’ll bring the speaker!", time: "12:08" } ] },
  { id: "aria", name: "Ari Wells", handle: "ari.wells", avatar: avatar("ari"), color: "peach", preview: "This reminded me of you 🥹", time: "Mon", unread: 0, online: false, category: "messages", messages: [ { id: 51, from: "them", text: "This reminded me of you 🥹", time: "14:11" } ] },
  { id: "sam", name: "Sam Rivera", handle: "samrivera", avatar: avatar("sam"), color: "lavender", preview: "photo.jpg", time: "Sun", unread: 0, online: false, category: "archive", messages: [ { id: 61, from: "them", text: "photo.jpg — this is the view from the cabin 🏔️", time: "11:20" } ] },
];
const timeNow = () => new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date());

function Brand({ small = false }: { small?: boolean }) { return <a className={`brand ${small ? "brand-small" : ""}`} href="#home" aria-label="Pippo home"><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 36 36"><path className="logo-back" d="M21 5.5h8a4.5 4.5 0 0 1 4.5 4.5v8a4.5 4.5 0 0 1-4.5 4.5h-2v5l-5-5h-1a4.5 4.5 0 0 1-4.5-4.5v-8A4.5 4.5 0 0 1 21 5.5Z"/><path className="logo-front" d="M7.5 9h11a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5h-6l-6 5v-5.5A5 5 0 0 1 2.5 22v-8a5 5 0 0 1 5-5Z"/><circle cx="10" cy="18" r="1.4"/><circle cx="15" cy="18" r="1.4"/><circle cx="20" cy="18" r="1.4"/></svg></span><span className="brand-word">pippo<span className="brand-period">.</span></span>{!small && <span className="brand-beta">BETA</span>}</a>; }
function Avatar({ src, name, online = false, size = "normal" }: { src: string; name: string; online?: boolean; size?: string }) { return <span className={`avatar avatar-${size}`}><img src={src} alt={name} />{online && <span className="online-dot" />}</span>; }

export default function Home() {
  const [darkTheme, setDarkTheme] = useState(true);
  const [statusIndex, setStatusIndex] = useState(0);
  const statusItems = ["Agent is working…", "Reminder · Meeting at 9 AM", "Agent sent the message"];
  useEffect(() => { const timer = window.setInterval(() => setStatusIndex(index => (index + 1) % statusItems.length), 4200); return () => window.clearInterval(timer); }, [statusItems.length]);
  const [chats, setChats] = useState(starter);
  const [selected, setSelected] = useState("maya");
  const [filter, setFilter] = useState<"all" | "unread" | "groups">("all");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [agentTask, setAgentTask] = useState("");
  const [taskReady, setTaskReady] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const current = chats.find(c => c.id === selected) ?? chats[0];
  const visibleChats = useMemo(() => chats.filter(c => c.name.toLowerCase().includes(query.toLowerCase()) || c.preview.toLowerCase().includes(query.toLowerCase())).filter(c => filter === "unread" ? c.unread > 0 : filter === "groups" ? c.category === "groups" : c.category !== "archive"), [chats, query, filter]);
  const totalUnread = chats.reduce((n, c) => n + c.unread, 0);
  const sendMessage = (text = draft, attachment?: string) => {
    if (!text.trim() && !attachment) return;
    const now = timeNow();
    setChats(prev => prev.map(c => c.id === selected ? { ...c, preview: text.trim() || `📎 ${attachment}`, time: "now", messages: [...c.messages, { id: Date.now(), from: "me", text: text.trim(), time: now, attachment }] } : c));
    setDraft(""); setEmojiOpen(false); requestAnimationFrame(() => inputRef.current?.focus());
  };
  const selectChat = (id: string) => { setSelected(id); setMobileChatOpen(true); setChats(prev => prev.map(c => c.id === id ? { ...c, unread: 0 } : c)); };
  const addReaction = (messageId: number, emoji: string) => setChats(prev => prev.map(c => c.id === selected ? { ...c, messages: c.messages.map(m => m.id === messageId ? { ...m, reaction: m.reaction ? undefined : `${emoji} 1` } : m) } : c));
  const startConversation = () => { const handle = window.prompt("Enter their @username to connect"); if (!handle?.trim()) return; const clean = handle.trim().replace(/^@/, ""); if (!/^[a-zA-Z0-9._]{2,24}$/.test(clean)) { window.alert("Use 2–24 letters, numbers, dots, or underscores."); return; } const existing = chats.find(c => c.handle.toLowerCase() === clean.toLowerCase()); if (existing) { selectChat(existing.id); return; } const id = `new-${Date.now()}`; const chat: Chat = { id, name: clean, handle: clean, avatar: avatar("alex"), color: "blue", preview: "You’re connected. Say hello 👋", time: "now", unread: 0, online: false, category: "messages", messages: [] }; setChats(prev => [chat, ...prev]); setSelected(id); setFilter("all"); setQuery(""); setMobileChatOpen(true); };
  return (
    <main className={`app-shell ${darkTheme ? "theme-dark" : ""}`} id="home">
      <header className="topbar"><Brand /><div className="topbar-note status-ticker" aria-live="polite" key={statusIndex}><span className={`status-pip status-pip-${statusIndex}`}/><span>{statusItems[statusIndex]}</span></div><div className="topbar-right"><button className="icon-button theme-toggle" onClick={() => setDarkTheme(v => !v)} aria-label={`Switch to ${darkTheme ? "light" : "dark"} theme`} title={`Switch to ${darkTheme ? "light" : "dark"} theme`}>{darkTheme ? <Sun size={17}/> : <Moon size={17}/>}</button><button className="icon-button top-help" aria-label="Help"><CircleHelp size={17} /></button></div></header>
      <div className="workspace">
        <nav className="app-drawer" aria-label="Main navigation"><a className="drawer-home drawer-active" href="/" aria-label="Home" title="Home"><HomeIcon size={19}/></a><button className="drawer-link" onClick={() => searchRef.current?.focus()} aria-label="Search" title="Search"><Search size={19}/></button><a className="drawer-link" href="/agent" aria-label="Agents" title="Agents"><WandSparkles size={19}/></a><div className="drawer-spacer"/><a className="drawer-link" href="/settings" aria-label="Settings" title="Settings"><Settings2 size={19}/></a><button className="drawer-profile" aria-label="Alex Morgan profile" title="Alex Morgan"><Avatar src={avatar("alex")} name="Alex Morgan" size="tiny"/></button></nav>
        <aside className={`sidebar ${mobileChatOpen ? "sidebar-mobile-hidden" : ""}`}>
          <div className="sidebar-heading"><div><span className="eyebrow">YOUR PEOPLE</span><h1>Inbox<span className="inbox-count">{String(totalUnread).padStart(2,"0")}</span></h1></div><div className="sidebar-tools"><a className="agent-orb" href="/agent" aria-label="Open Pippo AI agent"><WandSparkles size={17}/></a><button className="compose-button" onClick={startConversation} aria-label="Connect by username"><Plus size={19} /></button></div></div>
          <label className={`search-box ${searchFocused ? "search-focused" : ""}`}><Search size={16} /><input ref={searchRef} value={query} onChange={e => setQuery(e.target.value)} onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)} placeholder="Find a conversation" /><kbd><Command size={10} /> K</kbd></label>
          <nav className="filter-tabs" aria-label="Filter conversations">{([ ["all", "All"], ["unread", "Unread"], ["groups", "Groups"] ] as const).map(([id, label]) => <button key={id} className={`filter-tab ${filter === id ? "filter-active" : ""}`} onClick={() => setFilter(id)}>{label}{id === "unread" && totalUnread > 0 && <span className="tab-count">{totalUnread}</span>}</button>)}</nav>
          <div className="conversation-list">{visibleChats.length === 0 && <div className="empty-list"><Search size={20} /><span>No conversations found</span><small>Try searching a different name.</small></div>}{visibleChats.map(c => <button key={c.id} onClick={() => selectChat(c.id)} className={`conversation ${current.id === c.id ? "conversation-active" : ""}`}><Avatar src={c.avatar} name={c.name} online={c.online} /><span className="conversation-info"><span className="conversation-first"><span className="conversation-name">{c.name}</span><time>{c.time}</time></span><span className="conversation-last"><span className="conversation-preview">{c.preview}</span>{c.unread > 0 && <span className="unread-badge">{c.unread}</span>}</span></span></button>)}</div>
          <div className="sidebar-bottom"><button className="invite-link" onClick={startConversation}><span className="invite-icon"><Plus size={16} /></span><span><b>Connect with a username</b><small>Only people you know</small></span><ArrowUpRight size={15} /></button></div>
        </aside>
        <section className={`chat-panel ${mobileChatOpen ? "chat-panel-mobile-open" : ""}`} aria-label={`Conversation with ${current.name}`}>
          <header className="chat-header"><button className="icon-button mobile-back" onClick={() => setMobileChatOpen(false)} aria-label="Back to conversations"><ArrowLeft size={19} /></button><Avatar src={current.avatar} name={current.name} online={current.online} /><button className="contact-heading" onClick={() => setMenuOpen(v => !v)}><strong>{current.name}</strong><span><span className={current.online ? "status-live" : "status-offline"}>{current.online ? "online now" : "away"}</span><span className="header-handle"> · @{current.handle}</span></span></button><div className="header-actions"><button className={`icon-button ${menuOpen ? "icon-selected" : ""}`} onClick={() => setMenuOpen(v => !v)} aria-label="Conversation options"><Ellipsis size={20} /></button></div>{menuOpen && <div className="header-menu"><span className="eyebrow">YOUR CONVERSATION</span><button onClick={() => { setChats(p => p.map(c => c.id === current.id ? {...c, unread: 0} : c)); setMenuOpen(false); }}><CheckCheck size={15} /> Mark as read</button><button onClick={() => { setQuery(current.name); setMenuOpen(false); setSearchFocused(true); }}><Search size={15} /> Find in conversation</button><button onClick={() => { setMenuOpen(false); }}><Bell size={15} /> Notifications on</button><button onClick={() => setMenuOpen(false)}><X size={15} /> Close menu</button></div>}</header>
          <div className="chat-scroll">
            <div className="messages-area"><div className="day-divider"><span /><time>Today</time><span /></div>{current.messages.map((m, i) => { const previous = current.messages[i - 1]; const grouped = previous?.from === m.from; return <div key={m.id} className={`message-row ${m.from === "me" ? "message-mine" : "message-theirs"} ${grouped ? "message-grouped" : ""}`}>{m.from === "them" && !grouped && <Avatar src={current.avatar} name={current.name} size="mini" />}<div className="message-content"><div className={`message-bubble ${m.from === "me" ? "bubble-mine" : "bubble-theirs"}`}>{m.text && <span>{m.text}</span>}{m.attachment && <div className="attachment-card"><ImagePlus size={16} /><span>{m.attachment}</span></div>}</div><div className="message-meta"><time>{m.time}</time>{m.from === "me" && <CheckCheck size={13} className="read-check" />}{m.reaction && <button className="reaction-pill" onClick={() => addReaction(m.id, "🫶")}>{m.reaction}</button>}</div></div>{m.from === "me" && <button className="message-reaction" onClick={() => addReaction(m.id,"🫶")} aria-label="React with a heart"><Smile size={14} /></button>}</div>;})}</div>
          </div>
          <footer className="composer-wrap"><div className={`composer ${draft ? "composer-active" : ""}`}><button className="composer-attach icon-button" onClick={() => fileRef.current?.click()} aria-label="Attach a photo or file"><Paperclip size={18} /></button><input ref={fileRef} type="file" className="visually-hidden" accept="image/*,.pdf,.doc,.docx" onChange={e => { const file = e.target.files?.[0]; if(file) sendMessage("", file.name); e.target.value = ""; }} /><textarea ref={inputRef} rows={1} value={draft} onChange={e => { setDraft(e.target.value); e.target.style.height = "auto"; e.target.style.height = `${Math.min(e.target.scrollHeight, 104)}px`; }} onKeyDown={e => { if(e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }} placeholder={`Message ${current.name.split(" ")[0]}...`} aria-label={`Message ${current.name}`} /><button className={`icon-button emoji-trigger ${emojiOpen ? "icon-selected" : ""}`} onClick={() => setEmojiOpen(v => !v)} aria-label="Add an emoji"><Smile size={19} /></button><button className={`send-button ${draft.trim() ? "send-ready" : ""}`} onClick={() => sendMessage()} aria-label="Send message"><Send size={16} /></button>{emojiOpen && <div className="emoji-picker" aria-label="Choose an emoji">{["🫶","✨","😂","🥹","💙","🌱","☀️","🫐","👀","🎉","🥰","🤍"].map(e => <button key={e} onClick={() => {setDraft(d => d + e);setEmojiOpen(false);inputRef.current?.focus();}} aria-label={`Add ${e}`}>{e}</button>)}</div>}</div><div className="composer-hint"><span><kbd>↵</kbd> send</span><span><kbd>⇧ ↵</kbd> new line</span></div></footer>
        </section>

      </div>
    </main>
  );
}
