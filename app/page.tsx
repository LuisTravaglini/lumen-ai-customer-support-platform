"use client";

import { FormEvent, useMemo, useState } from "react";

type Message = {
  id: number;
  from: "customer" | "agent";
  text: string;
  time: string;
};

type Conversation = {
  id: number;
  initials: string;
  name: string;
  email: string;
  company: string;
  subject: string;
  preview: string;
  time: string;
  channel: string;
  priority: "Urgent" | "High" | "Normal";
  status: "Open" | "Waiting" | "Resolved";
  unread: number;
  tags: string[];
  plan: string;
  value: string;
  location: string;
  sentiment: string;
  messages: Message[];
};

const initialConversations: Conversation[] = [
  {
    id: 1,
    initials: "AM",
    name: "Alex Morgan",
    email: "alex@northstar.io",
    company: "Northstar Labs",
    subject: "Unable to access our enterprise workspace",
    preview: "Our entire support team is locked out after enabling SSO...",
    time: "2m",
    channel: "Email",
    priority: "Urgent",
    status: "Open",
    unread: 3,
    tags: ["Enterprise", "SSO", "At risk"],
    plan: "Enterprise",
    value: "$48,000 ARR",
    location: "Austin, US",
    sentiment: "Frustrated",
    messages: [
      {
        id: 1,
        from: "customer",
        time: "10:42 AM",
        text: "Hi team, our entire support organization is locked out after we enabled SSO this morning. We have 24 agents starting their shifts and none of them can get into the workspace.",
      },
      {
        id: 2,
        from: "customer",
        time: "10:45 AM",
        text: "The error says “SAML assertion audience mismatch.” This is blocking our live operation, so we need help urgently.",
      },
      {
        id: 3,
        from: "agent",
        time: "10:47 AM",
        text: "Hi Alex — I’m Maya, and I’ve taken ownership of this incident. I can see the failed SAML attempts and I’m checking the workspace configuration now.",
      },
      {
        id: 4,
        from: "customer",
        time: "10:49 AM",
        text: "Thanks, Maya. Is there a temporary way to let the team in while you investigate?",
      },
    ],
  },
  {
    id: 2,
    initials: "SK",
    name: "Sarah Kim",
    email: "sarah@atelier.co",
    company: "Atelier & Co.",
    subject: "Invoice shows the wrong seat count",
    preview: "We reduced our team to 12 last month, but the invoice...",
    time: "8m",
    channel: "Chat",
    priority: "High",
    status: "Open",
    unread: 1,
    tags: ["Billing", "Pro"],
    plan: "Pro",
    value: "$12,800 ARR",
    location: "Toronto, CA",
    sentiment: "Concerned",
    messages: [
      {
        id: 1,
        from: "customer",
        time: "10:31 AM",
        text: "We reduced our team from 18 to 12 seats last month, but the new invoice still includes all 18 seats. Can you correct it before Friday?",
      },
      {
        id: 2,
        from: "agent",
        time: "10:34 AM",
        text: "I’m looking into the seat history and invoice now. I’ll confirm the adjustment shortly.",
      },
    ],
  },
  {
    id: 3,
    initials: "JR",
    name: "James Rivera",
    email: "james@brava.com",
    company: "Brava Commerce",
    subject: "Webhook deliveries delayed",
    preview: "Events have been arriving 10–15 minutes late since...",
    time: "17m",
    channel: "Slack",
    priority: "High",
    status: "Waiting",
    unread: 0,
    tags: ["API", "Technical"],
    plan: "Enterprise",
    value: "$72,000 ARR",
    location: "Madrid, ES",
    sentiment: "Neutral",
    messages: [
      {
        id: 1,
        from: "customer",
        time: "10:12 AM",
        text: "Webhook events have been arriving 10–15 minutes late since 9 AM UTC. Our order fulfillment workflow depends on them.",
      },
      {
        id: 2,
        from: "agent",
        time: "10:20 AM",
        text: "We found an elevated queue in eu-west and engineering is draining it now. I’ll update you within 20 minutes.",
      },
    ],
  },
  {
    id: 4,
    initials: "NP",
    name: "Nina Patel",
    email: "nina@arcadia.health",
    company: "Arcadia Health",
    subject: "Data export for compliance review",
    preview: "Our compliance team needs a complete audit export...",
    time: "32m",
    channel: "Email",
    priority: "Normal",
    status: "Open",
    unread: 2,
    tags: ["Compliance", "Export"],
    plan: "Enterprise",
    value: "$95,000 ARR",
    location: "London, UK",
    sentiment: "Positive",
    messages: [
      {
        id: 1,
        from: "customer",
        time: "9:57 AM",
        text: "Our compliance team needs a complete audit-log export for Q2. Could you point me to the right workflow and retention limits?",
      },
    ],
  },
  {
    id: 5,
    initials: "EL",
    name: "Ethan Lee",
    email: "ethan@kinetic.dev",
    company: "Kinetic",
    subject: "Custom domain verification",
    preview: "The DNS record has been in place for more than 24 hours...",
    time: "1h",
    channel: "Chat",
    priority: "Normal",
    status: "Waiting",
    unread: 0,
    tags: ["Domains", "Setup"],
    plan: "Growth",
    value: "$8,400 ARR",
    location: "Singapore",
    sentiment: "Neutral",
    messages: [
      {
        id: 1,
        from: "customer",
        time: "9:12 AM",
        text: "Our CNAME has been in place for more than 24 hours, but the custom domain still shows as pending.",
      },
    ],
  },
];

const navItems = [
  { id: "inbox", icon: "⌁", label: "Inbox", count: 12 },
  { id: "copilot", icon: "✦", label: "AI Copilot" },
  { id: "automation", icon: "⌘", label: "Automations" },
  { id: "knowledge", icon: "▤", label: "Knowledge" },
  { id: "analytics", icon: "↗", label: "Analytics" },
];

const demoReplies: Record<string, string> = {
  reply:
    "Hi Alex — yes, we can restore access safely while we correct the SAML configuration. I’ve enabled a temporary admin bypass for your two workspace owners, valid for 60 minutes. Please sign in with email and password, then update the Audience URI to the value shown under Settings → Security → SSO. I’ll stay on this incident and verify the next login attempt with you.",
  summarize:
    "Enterprise customer Northstar Labs has 24 agents locked out after enabling SSO. Error: SAML assertion audience mismatch. Customer needs an immediate access workaround. Maya owns the incident and has confirmed failed SAML attempts. High churn risk due to live operational impact.",
  tone:
    "Hi Alex — I completely understand the urgency, especially with 24 agents waiting to begin their shifts. We can restore access safely while we correct the SAML configuration. I’m enabling a temporary admin bypass now and will stay with you until the team is fully operational.",
};

function AppIcon({ children }: { children: React.ReactNode }) {
  return <span className="app-icon">{children}</span>;
}

export default function Home() {
  const [activeView, setActiveView] = useState("inbox");
  const [conversations, setConversations] =
    useState<Conversation[]>(initialConversations);
  const [selectedId, setSelectedId] = useState(1);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [reply, setReply] = useState("");
  const [generating, setGenerating] = useState(false);
  const [toast, setToast] = useState("");
  const [rightPanel, setRightPanel] = useState(true);
  const [aiMode, setAiMode] = useState<"unverified" | "live" | "demo">("unverified");

  const selected =
    conversations.find((conversation) => conversation.id === selectedId) ??
    conversations[0];

  const visibleConversations = useMemo(() => {
    return conversations.filter((conversation) => {
      const matchesFilter =
        filter === "All" ||
        (filter === "Unread" && conversation.unread > 0) ||
        (filter === "Priority" &&
          ["Urgent", "High"].includes(conversation.priority));
      const searchable =
        `${conversation.name} ${conversation.company} ${conversation.subject}`.toLowerCase();
      return matchesFilter && searchable.includes(query.toLowerCase());
    });
  }, [conversations, filter, query]);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  }

  async function generateAI(action: "reply" | "summarize" | "tone") {
    setGenerating(true);
    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          customer: selected.name,
          subject: selected.subject,
          messages: selected.messages.map((message) => ({
            role: message.from,
            text: message.text,
          })),
          draft: reply,
        }),
      });
      const data = (await response.json()) as { text?: string; mode?: "live" | "demo" };
      const text = data.text || demoReplies[action];
      const mode = data.mode === "live" ? "live" : "demo";
      setAiMode(mode);
      if (action === "summarize") {
        showToast(mode === "live" ? "Live AI summary copied to the internal note" : "Demo summary shown — AI provider unavailable");
      } else {
        setReply(text);
        showToast(mode === "live" ? "Live AI response ready" : "Demo response shown — AI provider unavailable");
      }
    } catch {
      setAiMode("demo");
      if (action !== "summarize") setReply(demoReplies[action]);
      showToast("Demo response shown — AI request could not be completed");
    } finally {
      setGenerating(false);
    }
  }

  function sendReply(event: FormEvent) {
    event.preventDefault();
    if (!reply.trim()) return;
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === selected.id
          ? {
              ...conversation,
              status: "Waiting",
              unread: 0,
              messages: [
                ...conversation.messages,
                {
                  id: Date.now(),
                  from: "agent",
                  text: reply,
                  time: "Now",
                },
              ],
            }
          : conversation,
      ),
    );
    setReply("");
    showToast("Reply sent · SLA timer paused");
  }

  function resolveConversation() {
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === selected.id
          ? { ...conversation, status: "Resolved", unread: 0 }
          : conversation,
      ),
    );
    showToast("Conversation resolved");
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <span />
            <span />
          </div>
          <div>
            <strong>LUMEN</strong>
            <small>Support OS</small>
          </div>
        </div>

        <nav className="primary-nav" aria-label="Primary navigation">
          <p className="nav-label">Workspace</p>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={activeView === item.id ? "active" : ""}
              onClick={() => setActiveView(item.id)}
            >
              <AppIcon>{item.icon}</AppIcon>
              <span>{item.label}</span>
              {item.count ? <em>{item.count}</em> : null}
            </button>
          ))}
          <p className="nav-label space-top">Manage</p>
          <button
            className={activeView === "team" ? "active" : ""}
            onClick={() => setActiveView("team")}
          >
            <AppIcon>◎</AppIcon>
            <span>Team</span>
          </button>
          <button
            className={activeView === "settings" ? "active" : ""}
            onClick={() => setActiveView("settings")}
          >
            <AppIcon>⚙</AppIcon>
            <span>Settings</span>
          </button>
        </nav>

        <div className="sidebar-health">
          <div className="health-row">
            <span className="health-pulse" />
            <div>
              <strong>All systems normal</strong>
              <small>99.99% uptime</small>
            </div>
          </div>
          <p className="prototype-note">Portfolio prototype · sample workspace data. AI results are labelled Live or Demo after each request.</p>
        </div>

        <button className="profile-button">
          <span className="avatar avatar-maya">MS</span>
          <span>
            <strong>Maya Santos</strong>
            <small>Support Lead</small>
          </span>
          <span className="profile-more">•••</span>
        </button>
      </aside>

      {activeView === "inbox" ? (
        <InboxView
          conversations={visibleConversations}
          selected={selected}
          selectedId={selectedId}
          setSelectedId={setSelectedId}
          filter={filter}
          setFilter={setFilter}
          query={query}
          setQuery={setQuery}
          reply={reply}
          setReply={setReply}
          generating={generating}
          generateAI={generateAI}
          sendReply={sendReply}
          resolveConversation={resolveConversation}
          rightPanel={rightPanel}
          setRightPanel={setRightPanel}
          aiMode={aiMode}
        />
      ) : (
        <WorkspaceView
          view={activeView}
          setView={setActiveView}
          generateAI={generateAI}
        />
      )}

      {toast ? (
        <div className="toast" role="status">
          <span>✓</span>
          {toast}
        </div>
      ) : null}
    </main>
  );
}

type InboxProps = {
  conversations: Conversation[];
  selected: Conversation;
  selectedId: number;
  setSelectedId: (id: number) => void;
  filter: string;
  setFilter: (filter: string) => void;
  query: string;
  setQuery: (query: string) => void;
  reply: string;
  setReply: (reply: string) => void;
  generating: boolean;
  generateAI: (action: "reply" | "summarize" | "tone") => Promise<void>;
  sendReply: (event: FormEvent) => void;
  resolveConversation: () => void;
  rightPanel: boolean;
  setRightPanel: (value: boolean) => void;
  aiMode: "unverified" | "live" | "demo";
};

function InboxView({
  conversations,
  selected,
  selectedId,
  setSelectedId,
  filter,
  setFilter,
  query,
  setQuery,
  reply,
  setReply,
  generating,
  generateAI,
  sendReply,
  resolveConversation,
  rightPanel,
  setRightPanel,
  aiMode,
}: InboxProps) {
  return (
    <section className={`inbox-layout ${rightPanel ? "" : "panel-closed"}`}>
      <aside className="conversation-list">
        <header className="list-header">
          <div>
            <p className="eyebrow">Customer operations</p>
            <h1>Inbox</h1>
          </div>
          <button className="icon-button" aria-label="Create conversation">
            +
          </button>
        </header>

        <label className="search-box">
          <span>⌕</span>
          <input
            aria-label="Search conversations"
            placeholder="Search conversations"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <kbd>⌘ K</kbd>
        </label>

        <div className="filter-tabs">
          {["All", "Unread", "Priority"].map((item) => (
            <button
              key={item}
              className={filter === item ? "active" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
              {item === "All" ? <span>12</span> : null}
            </button>
          ))}
          <button className="filter-icon" aria-label="More filters">
            ≡
          </button>
        </div>

        <div className="conversation-scroll">
          <div className="queue-summary">
            <span>My open conversations</span>
            <strong>{conversations.length}</strong>
          </div>
          {conversations.map((conversation) => (
            <button
              key={conversation.id}
              className={`conversation-card ${
                selectedId === conversation.id ? "selected" : ""
              }`}
              onClick={() => setSelectedId(conversation.id)}
            >
              <span className={`avatar avatar-${conversation.id}`}>
                {conversation.initials}
              </span>
              <span className="conversation-copy">
                <span className="conversation-topline">
                  <strong>{conversation.name}</strong>
                  <time>{conversation.time}</time>
                </span>
                <span className="conversation-subject">
                  {conversation.subject}
                </span>
                <span className="conversation-preview">
                  {conversation.preview}
                </span>
                <span className="conversation-meta">
                  <em className={`channel channel-${conversation.channel.toLowerCase()}`}>
                    {conversation.channel === "Email"
                      ? "✉"
                      : conversation.channel === "Slack"
                        ? "#"
                        : "◌"}{" "}
                    {conversation.channel}
                  </em>
                  {conversation.priority !== "Normal" ? (
                    <em
                      className={`priority priority-${conversation.priority.toLowerCase()}`}
                    >
                      {conversation.priority}
                    </em>
                  ) : null}
                  <span className="card-spacer" />
                  {conversation.unread ? (
                    <b className="unread-count">{conversation.unread}</b>
                  ) : (
                    <i className="status-dot" />
                  )}
                </span>
              </span>
            </button>
          ))}
          {conversations.length === 0 ? (
            <div className="empty-state">
              <span>⌕</span>
              <strong>No conversations found</strong>
              <small>Try a different filter or search term.</small>
            </div>
          ) : null}
        </div>
      </aside>

      <section className="thread-panel">
        <header className="thread-header">
          <div className="thread-person">
            <span className={`avatar avatar-${selected.id}`}>
              {selected.initials}
            </span>
            <div>
              <h2>{selected.subject}</h2>
              <p>
                {selected.name} <span>•</span> {selected.company}
              </p>
            </div>
          </div>
          <div className="thread-actions">
            <span className={`sla-chip ${selected.priority === "Urgent" ? "risk" : ""}`}>
              <i /> SLA · {selected.priority === "Urgent" ? "12m left" : "1h 24m"}
            </span>
            <button className="icon-button" aria-label="Snooze conversation">
              ◷
            </button>
            <button className="icon-button" aria-label="More actions">
              •••
            </button>
            <button className="resolve-button" onClick={resolveConversation}>
              <span>✓</span>
              {selected.status === "Resolved" ? "Resolved" : "Resolve"}
            </button>
            <button
              className="icon-button panel-toggle"
              aria-label="Toggle customer details"
              onClick={() => setRightPanel(!rightPanel)}
            >
              ◫
            </button>
          </div>
        </header>

        <div className="thread-scroll">
          <div className="thread-date">
            <span>Today</span>
          </div>
          {selected.messages.map((message) => (
            <article
              className={`message-row ${
                message.from === "agent" ? "message-agent" : ""
              }`}
              key={message.id}
            >
              <span
                className={`avatar ${
                  message.from === "agent"
                    ? "avatar-maya"
                    : `avatar-${selected.id}`
                }`}
              >
                {message.from === "agent" ? "MS" : selected.initials}
              </span>
              <div className="message-content">
                <div className="message-author">
                  <strong>
                    {message.from === "agent" ? "Maya Santos" : selected.name}
                  </strong>
                  <span>{message.time}</span>
                  {message.from === "agent" ? <em>you</em> : null}
                </div>
                <p>{message.text}</p>
              </div>
            </article>
          ))}
          <div className="ai-insight">
            <div className="ai-insight-icon">✦</div>
            <div>
              <strong>Lumen AI detected a critical incident</strong>
              <p>
                Authentication outage affecting 24 agents. Recommended:
                temporary owner bypass + SAML Audience URI validation.
              </p>
            </div>
            <button onClick={() => generateAI("summarize")}>Add note</button>
          </div>
        </div>

        <form className="composer" onSubmit={sendReply}>
          <div className="composer-tabs">
            <button type="button" className="active">
              Reply
            </button>
            <button type="button">Internal note</button>
            <span className="composer-spacer" />
            <button type="button" className="recipient">
              To: {selected.email}⌄
            </button>
          </div>
          <div className="composer-body">
            {generating ? (
              <div className="generating-state">
                <span className="spark">✦</span>
                <div>
                  <i />
                  <i />
                  <i />
                </div>
                <small>Lumen AI is drafting a context-aware reply…</small>
              </div>
            ) : (
              <textarea
                aria-label="Reply message"
                placeholder={`Reply to ${selected.name}…`}
                value={reply}
                onChange={(event) => setReply(event.target.value)}
              />
            )}
          </div>
          <div className="composer-toolbar">
            <div className="format-tools">
              <button type="button" aria-label="Attach file">
                ⌕
              </button>
              <button type="button" aria-label="Bold text">
                <b>B</b>
              </button>
              <button type="button" aria-label="Insert link">
                ∞
              </button>
              <button type="button" aria-label="Insert saved reply">
                ▤
              </button>
            </div>
            <button
              type="button"
              className="ai-draft-button"
              onClick={() => generateAI(reply ? "tone" : "reply")}
              disabled={generating}
            >
              <span>✦</span>
              {reply ? "Improve tone" : "Draft with AI"}
            </button>
            <button className="send-button" type="submit" disabled={!reply.trim()}>
              Send
              <span>⌘↵</span>
            </button>
          </div>
        </form>
      </section>

      {rightPanel ? <CustomerPanel selected={selected} aiMode={aiMode} /> : null}
    </section>
  );
}

function CustomerPanel({ selected, aiMode }: { selected: Conversation; aiMode: "unverified" | "live" | "demo" }) {
  return (
    <aside className="customer-panel">
      <header>
        <h3>Customer context</h3>
        <button aria-label="Close details">×</button>
      </header>
      <div className="customer-summary">
        <span className={`avatar avatar-large avatar-${selected.id}`}>
          {selected.initials}
        </span>
        <h4>{selected.name}</h4>
        <p>{selected.company}</p>
        <div className={`sentiment sentiment-${selected.sentiment.toLowerCase()}`}>
          <span>●</span> {selected.sentiment} sentiment
        </div>
      </div>

      <div className="customer-facts">
        <div>
          <span>PLAN</span>
          <strong>{selected.plan}</strong>
        </div>
        <div>
          <span>ACCOUNT VALUE</span>
          <strong>{selected.value}</strong>
        </div>
        <div>
          <span>LOCATION</span>
          <strong>{selected.location}</strong>
        </div>
        <div>
          <span>LOCAL TIME</span>
          <strong>10:54 AM</strong>
        </div>
      </div>

      <section className="panel-section">
        <div className="panel-title">
          <strong>Tags</strong>
          <button>+</button>
        </div>
        <div className="tag-list">
          {selected.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </section>

      <section className="panel-section">
        <div className="panel-title">
          <strong>AI intelligence</strong>
          <span className={`ai-label ai-${aiMode}`}>✦ {aiMode === "live" ? "Live" : aiMode === "demo" ? "Demo" : "Ready to test"}</span>
        </div>
        <div className="intelligence-card">
          <div>
            <span>Churn risk</span>
            <strong className="risk-text">High</strong>
          </div>
          <div className="risk-meter">
            <i />
          </div>
          <p>Operational blocker + enterprise account</p>
        </div>
        <div className="next-action">
          <span>Recommended next action</span>
          <strong>Escalate to identity engineering</strong>
          <p>Based on similar incidents and account tier.</p>
        </div>
      </section>

      <section className="panel-section">
        <div className="panel-title">
          <strong>Recent activity</strong>
          <button>View all</button>
        </div>
        <div className="activity-item">
          <span className="activity-icon">↗</span>
          <div>
            <strong>Plan upgraded</strong>
            <p>Growth → Enterprise</p>
          </div>
          <time>12d</time>
        </div>
        <div className="activity-item">
          <span className="activity-icon">✓</span>
          <div>
            <strong>CSAT received</strong>
            <p>5/5 · “Excellent support”</p>
          </div>
          <time>28d</time>
        </div>
      </section>
    </aside>
  );
}

function WorkspaceView({
  view,
  setView,
  generateAI,
}: {
  view: string;
  setView: (view: string) => void;
  generateAI: (action: "reply" | "summarize" | "tone") => Promise<void>;
}) {
  const [ask, setAsk] = useState("");
  const [answer, setAnswer] = useState("");
  const [switches, setSwitches] = useState([true, true, false, true]);

  const headings: Record<string, { eyebrow: string; title: string; copy: string }> =
    {
      copilot: {
        eyebrow: "AI workspace",
        title: "Copilot",
        copy: "Answers grounded in every conversation, article and customer signal.",
      },
      automation: {
        eyebrow: "Workflows",
        title: "Automations",
        copy: "Route, prioritize and resolve repetitive work without losing control.",
      },
      knowledge: {
        eyebrow: "Knowledge operations",
        title: "Knowledge base",
        copy: "One trusted source for agents, customers and AI-generated answers.",
      },
      analytics: {
        eyebrow: "Performance intelligence",
        title: "Analytics",
        copy: "See service health, team performance and customer risk in real time.",
      },
      team: {
        eyebrow: "Workforce",
        title: "Team",
        copy: "Balance capacity, expertise and service quality across your operation.",
      },
      settings: {
        eyebrow: "Workspace controls",
        title: "Settings",
        copy: "Configure channels, security, SLAs and data governance.",
      },
    };

  const heading = headings[view] ?? headings.analytics;

  function askCopilot(event: FormEvent) {
    event.preventDefault();
    if (!ask.trim()) return;
    setAnswer(
      "Northstar Labs is the highest-priority account right now. Their SSO incident affects 24 agents, carries $48K ARR, and has 12 minutes remaining on the SLA. Recommended: enable the temporary owner bypass and escalate to Identity Engineering.",
    );
    generateAI("summarize");
  }

  return (
    <section className="workspace-view">
      <header className="workspace-topbar">
        <div>
          <p className="eyebrow">{heading.eyebrow}</p>
          <h1>{heading.title}</h1>
          <p>{heading.copy}</p>
        </div>
        <div className="workspace-actions">
          <button className="secondary-button">Last 30 days⌄</button>
          <button className="primary-button">
            {view === "automation"
              ? "+ New automation"
              : view === "knowledge"
                ? "+ New article"
                : "Export report"}
          </button>
        </div>
      </header>

      {view === "copilot" ? (
        <section className="copilot-view">
          <div className="copilot-orb">
            <span>✦</span>
          </div>
          <p className="copilot-kicker">LUMEN INTELLIGENCE</p>
          <h2>What do you want to know?</h2>
          <p className="copilot-lead">
            Ask across 18,420 conversations, 326 knowledge articles and your
            live customer graph.
          </p>
          <form onSubmit={askCopilot} className="copilot-search">
            <span>✦</span>
            <input
              value={ask}
              onChange={(event) => setAsk(event.target.value)}
              placeholder="Which accounts need attention today?"
            />
            <button>Ask Copilot</button>
          </form>
          <div className="suggestion-row">
            {[
              "Summarize today’s risks",
              "Why is first response time up?",
              "Find documentation gaps",
            ].map((item) => (
              <button key={item} onClick={() => setAsk(item)}>
                {item}
              </button>
            ))}
          </div>
          {answer ? (
            <article className="copilot-answer">
              <div className="answer-label">
                <span>✦</span> Answer grounded in 4 sources
              </div>
              <p>{answer}</p>
              <div className="answer-sources">
                <span>#4528 · SSO incident</span>
                <span>Northstar account</span>
                <span>SLA policy</span>
              </div>
            </article>
          ) : null}
        </section>
      ) : null}

      {view === "analytics" ? <AnalyticsView /> : null}
      {view === "automation" ? (
        <AutomationView
          switches={switches}
          setSwitches={setSwitches}
        />
      ) : null}
      {view === "knowledge" ? <KnowledgeView /> : null}
      {view === "team" ? <TeamView /> : null}
      {view === "settings" ? <SettingsView setView={setView} /> : null}
    </section>
  );
}

function AnalyticsView() {
  const bars = [44, 58, 51, 72, 64, 81, 74, 86, 78, 92, 88, 96];
  return (
    <div className="analytics-grid">
      <div className="metric-card">
        <div className="metric-heading">
          <span>First response time</span>
          <em className="trend-positive">↓ 18.4%</em>
        </div>
        <strong>3m 42s</strong>
        <p>Goal: under 5 minutes</p>
        <div className="mini-progress">
          <span style={{ width: "82%" }} />
        </div>
      </div>
      <div className="metric-card">
        <div className="metric-heading">
          <span>Resolution rate</span>
          <em className="trend-positive">↑ 6.2%</em>
        </div>
        <strong>91.8%</strong>
        <p>1,284 conversations resolved</p>
        <div className="mini-progress">
          <span style={{ width: "92%" }} />
        </div>
      </div>
      <div className="metric-card">
        <div className="metric-heading">
          <span>Customer satisfaction</span>
          <em className="trend-positive">↑ 2.1%</em>
        </div>
        <strong>4.87<span>/ 5</span></strong>
        <p>Based on 742 responses</p>
        <div className="mini-progress">
          <span style={{ width: "97%" }} />
        </div>
      </div>
      <div className="metric-card">
        <div className="metric-heading">
          <span>AI resolution</span>
          <em className="trend-positive">↑ 12.7%</em>
        </div>
        <strong>38.4%</strong>
        <p>493 conversations automated</p>
        <div className="mini-progress">
          <span style={{ width: "68%" }} />
        </div>
      </div>

      <article className="chart-card volume-chart">
        <div className="chart-header">
          <div>
            <h3>Conversation volume</h3>
            <p>Inbound vs. resolved conversations</p>
          </div>
          <div className="legend">
            <span><i className="legend-inbound" /> Inbound</span>
            <span><i className="legend-resolved" /> Resolved</span>
          </div>
        </div>
        <div className="bar-chart">
          {bars.map((height, index) => (
            <div className="bar-pair" key={index}>
              <i style={{ height: `${height}%` }} />
              <i style={{ height: `${Math.max(height - 9, 22)}%` }} />
            </div>
          ))}
        </div>
        <div className="chart-axis">
          <span>Jul 1</span><span>Jul 6</span><span>Jul 12</span>
          <span>Jul 18</span><span>Jul 24</span>
        </div>
      </article>

      <article className="chart-card channel-card">
        <div className="chart-header">
          <div>
            <h3>Channels</h3>
            <p>Volume distribution</p>
          </div>
          <button>•••</button>
        </div>
        <div className="donut-wrap">
          <div className="donut">
            <div><strong>2,847</strong><span>Total</span></div>
          </div>
          <div className="channel-legend">
            <div><i className="c-email" /><span>Email</span><strong>46%</strong></div>
            <div><i className="c-chat" /><span>Live chat</span><strong>31%</strong></div>
            <div><i className="c-slack" /><span>Slack</span><strong>15%</strong></div>
            <div><i className="c-api" /><span>API</span><strong>8%</strong></div>
          </div>
        </div>
      </article>

      <article className="chart-card team-table">
        <div className="chart-header">
          <div>
            <h3>Team performance</h3>
            <p>Quality and efficiency by teammate</p>
          </div>
          <button>View all →</button>
        </div>
        <div className="table-head">
          <span>Teammate</span><span>Conversations</span><span>FRT</span><span>CSAT</span>
        </div>
        {[
          ["MS", "Maya Santos", "186", "2m 14s", "4.96"],
          ["JC", "Jordan Chen", "172", "3m 02s", "4.91"],
          ["ON", "Olivia Novak", "158", "3m 24s", "4.88"],
        ].map((row, index) => (
          <div className="table-row" key={row[1]}>
            <span><i className={`avatar avatar-${index + 1}`}>{row[0]}</i><strong>{row[1]}</strong></span>
            <span>{row[2]}</span><span>{row[3]}</span><span>★ {row[4]}</span>
          </div>
        ))}
      </article>
    </div>
  );
}

function AutomationView({
  switches,
  setSwitches,
}: {
  switches: boolean[];
  setSwitches: (switches: boolean[]) => void;
}) {
  const rules = [
    ["✦", "VIP customer escalation", "Account value > $25K ARR", "Assign to Enterprise Team", "1,284"],
    ["⌁", "Urgent sentiment routing", "Sentiment is frustrated", "Set priority to urgent", "846"],
    ["◷", "SLA risk prevention", "SLA remaining < 15 min", "Notify team lead", "312"],
    ["✓", "Auto-resolve confirmations", "Customer says “thank you”", "Wait 24h and resolve", "2,104"],
  ];
  return (
    <div className="automation-list">
      <div className="automation-summary">
        <div><span>Active workflows</span><strong>12</strong><small>4 triggered today</small></div>
        <div><span>Hours saved</span><strong>184h</strong><small>This month</small></div>
        <div><span>Automated actions</span><strong>4,546</strong><small>99.8% successful</small></div>
      </div>
      <div className="automation-table">
        <div className="automation-table-head">
          <span>Workflow</span><span>Trigger</span><span>Action</span><span>Runs</span><span>Status</span>
        </div>
        {rules.map((rule, index) => (
          <div className="automation-row" key={rule[1]}>
            <span className="workflow-name"><i>{rule[0]}</i><strong>{rule[1]}</strong></span>
            <span>{rule[2]}</span>
            <span>{rule[3]}</span>
            <span><b>{rule[4]}</b></span>
            <span>
              <button
                className={`switch ${switches[index] ? "on" : ""}`}
                onClick={() =>
                  setSwitches(
                    switches.map((value, itemIndex) =>
                      itemIndex === index ? !value : value,
                    ),
                  )
                }
                aria-label={`Toggle ${rule[1]}`}
              >
                <i />
              </button>
            </span>
          </div>
        ))}
      </div>
      <div className="workflow-builder-preview">
        <div>
          <span className="step-number">1</span>
          <p><small>WHEN</small><strong>New conversation arrives</strong></p>
        </div>
        <i className="workflow-line" />
        <div>
          <span className="step-number">2</span>
          <p><small>IF</small><strong>Customer is Enterprise</strong></p>
        </div>
        <i className="workflow-line" />
        <div className="ai-step">
          <span className="step-number">✦</span>
          <p><small>ASK AI</small><strong>Classify intent & urgency</strong></p>
        </div>
        <i className="workflow-line" />
        <div>
          <span className="step-number">4</span>
          <p><small>THEN</small><strong>Route to specialist</strong></p>
        </div>
      </div>
    </div>
  );
}

function KnowledgeView() {
  const articles = [
    ["Getting started with SAML SSO", "Security", "Published", "2.4k", "92%"],
    ["Understanding your billing cycle", "Billing", "Published", "1.8k", "89%"],
    ["Webhook delivery and retries", "Developers", "Published", "1.2k", "95%"],
    ["Exporting audit logs", "Compliance", "Draft", "—", "—"],
    ["Custom domain configuration", "Setup", "Published", "986", "84%"],
  ];
  return (
    <div className="knowledge-layout">
      <aside className="knowledge-health">
        <p className="eyebrow">AI content health</p>
        <div className="health-score"><strong>87</strong><span>/100</span></div>
        <h3>Your knowledge is in great shape</h3>
        <p>12 opportunities could improve AI resolution by an estimated 4.2%.</p>
        <button>Review opportunities</button>
        <div className="health-breakdown">
          <div><span>Coverage</span><strong>91%</strong></div>
          <div><span>Freshness</span><strong>84%</strong></div>
          <div><span>Accuracy</span><strong>93%</strong></div>
        </div>
      </aside>
      <section className="article-table">
        <div className="article-toolbar">
          <label><span>⌕</span><input placeholder="Search 326 articles" /></label>
          <button>All collections⌄</button>
        </div>
        <div className="article-head">
          <span>Article</span><span>Collection</span><span>Status</span><span>Views</span><span>Helpful</span>
        </div>
        {articles.map((article) => (
          <div className="article-row" key={article[0]}>
            <span><i>▤</i><strong>{article[0]}</strong></span>
            <span>{article[1]}</span>
            <span><em className={article[2] === "Draft" ? "draft" : ""}>{article[2]}</em></span>
            <span>{article[3]}</span><span>{article[4]}</span>
          </div>
        ))}
      </section>
    </div>
  );
}

function TeamView() {
  return (
    <div className="team-layout">
      <div className="capacity-card">
        <div><span className="health-pulse" /><strong>8 teammates online</strong><small>Across 3 time zones</small></div>
        <div className="capacity-meter"><span style={{ width: "68%" }} /></div>
        <p><span>Team capacity</span><strong>68%</strong></p>
      </div>
      {[
        ["MS", "Maya Santos", "Support Lead", "Identity · Enterprise", "6 open", "Online"],
        ["JC", "Jordan Chen", "Senior Specialist", "API · Developers", "4 open", "Online"],
        ["ON", "Olivia Novak", "Support Specialist", "Billing · Accounts", "7 open", "Busy"],
        ["LM", "Leo Martins", "Support Specialist", "Onboarding · Setup", "3 open", "Online"],
      ].map((member, index) => (
        <article className="team-member" key={member[1]}>
          <span className={`avatar avatar-large avatar-${index + 1}`}>{member[0]}</span>
          <div><h3>{member[1]}</h3><p>{member[2]}</p><span>{member[3]}</span></div>
          <strong>{member[4]}</strong>
          <em className={member[5] === "Busy" ? "busy" : ""}><i />{member[5]}</em>
          <button>•••</button>
        </article>
      ))}
    </div>
  );
}

function SettingsView({ setView }: { setView: (view: string) => void }) {
  return (
    <div className="settings-layout">
      <aside className="settings-nav">
        {["General", "Channels", "AI & automation", "SLAs", "Security", "Data & privacy"].map((item, index) => (
          <button className={index === 2 ? "active" : ""} key={item}>{item}<span>›</span></button>
        ))}
      </aside>
      <section className="settings-content">
        <div className="settings-section-title">
          <div><h2>AI & automation</h2><p>Control how Lumen AI supports your team and customers.</p></div>
          <span className="enterprise-chip">Enterprise controls</span>
        </div>
        <div className="setting-card">
          <div><span className="setting-icon">✦</span><div><strong>Agent Copilot</strong><p>Draft replies, summarize threads and recommend next actions.</p></div></div>
          <button className="switch on"><i /></button>
        </div>
        <div className="setting-card">
          <div><span className="setting-icon">◎</span><div><strong>Knowledge grounding</strong><p>Only answer using approved workspace content and customer context.</p></div></div>
          <button className="switch on"><i /></button>
        </div>
        <div className="setting-card">
          <div><span className="setting-icon">⌁</span><div><strong>Human approval</strong><p>Require agent review before AI-generated messages are sent.</p></div></div>
          <button className="switch on"><i /></button>
        </div>
        <div className="security-note">
          <span>▣</span>
          <div><strong>Enterprise data controls</strong><p>Customer content is encrypted in transit and at rest. AI responses are logged for audit and quality review.</p></div>
          <button onClick={() => setView("knowledge")}>View governance →</button>
        </div>
      </section>
    </div>
  );
}
