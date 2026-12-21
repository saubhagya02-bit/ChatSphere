import { useState, useEffect, useRef } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import { formatMessageTime, avatarColor, initials } from "../lib/utils";
import useKeyboardSound from "../hooks/useKeyboardSound";
import { useIsMobile, useCanHover } from "../hooks/useMediaQuery";
import toast from "react-hot-toast";

const S = {
  sidebar: "#111318",
  sideHdr: "#13161e",
  mainBg: "#0e1117",
  chatBg: "#0e1117",
  bg3: "#1a1f2b",
  bg4: "#222736",
  border: "rgba(255,255,255,0.06)",
  accent: "#00e5a0",
  accent2: "#00c589",
  accentDim: "rgba(0,229,160,0.10)",
  sent: "#1a4731",
  sentBorder: "rgba(0,229,160,0.25)",
  recv: "#0f3324",
  recvBorder: "rgba(0,229,160,0.15)",
  text1: "#e8edf8",
  text2: "#7d8799",
  text3: "#444d5e",
  online: "#00e5a0",
  red: "#ff5c6a",
};

const CALL_ICONS = {
  mic: (
    <>
      <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
      <path d="M19 10v2a7 7 0 01-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </>
  ),
  micOff: (
    <>
      <line x1="1" y1="1" x2="23" y2="23" />
      <path d="M9 9v3a3 3 0 005.12 2.12M15 9.34V4a3 3 0 00-5.94-.6" />
      <path d="M17 16.95A7 7 0 015 12v-2m14 0v2a7 7 0 01-.11 1.23" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </>
  ),
  speaker: (
    <>
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07" />
    </>
  ),
  speakerOff: (
    <>
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="23" y1="9" x2="17" y2="15" />
      <line x1="17" y1="9" x2="23" y2="15" />
    </>
  ),
  video: (
    <>
      <polygon points="23 7 16 12 23 17 23 7" />
      <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
    </>
  ),
  videoOff: (
    <>
      <path d="M16 16v1a2 2 0 01-2 2H3a2 2 0 01-2-2V7a2 2 0 012-2h2m5.66 0H14a2 2 0 012 2v3.34l1 1L23 7v10" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </>
  ),
  phone: (
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
  ),
};

function CallIcon({ name, size = 24, style }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
    >
      {CALL_ICONS[name]}
    </svg>
  );
}

function CallControlButton({
  label,
  icon,
  active = false,
  danger = false,
  onClick,
}) {
  const size = "clamp(56px, 16vw, 64px)";
  const idleBg = danger ? "#FF3B30" : "rgba(255,255,255,.16)";
  const restBg = active ? "#fff" : idleBg;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
      }}
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        aria-pressed={danger ? undefined : active}
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          border: "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: restBg,
          color: active ? "#111" : "#fff",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          boxShadow: danger ? "0 8px 24px rgba(255,59,48,.45)" : "none",
          transition: "transform .18s ease, background .18s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.06)";
          if (!active)
            e.currentTarget.style.background = danger
              ? "#e0352b"
              : "rgba(255,255,255,.26)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.background = restBg;
        }}
        onMouseDown={(e) => (e.currentTarget.style.transform = "scale(.94)")}
        onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1.06)")}
      >
        <CallIcon
          name={icon}
          size={26}
          style={danger ? { transform: "rotate(135deg)" } : undefined}
        />
      </button>
      <span
        style={{
          fontSize: 12,
          fontWeight: 500,
          color: "rgba(255,255,255,.75)",
        }}
      >
        {label}
      </span>
    </div>
  );
}

/*TICKS  
   ✓  grey  = sending (optimistic)
   ✓✓ grey  = delivered (saved to DB, not yet seen)
   ✓✓ green = seen (receiver opened the chat) */
function Ticks({ msg }) {
  if (msg.isOptimistic) {
    return (
      <svg width="14" height="10" viewBox="0 0 14 10" fill="none">
        <path
          d="M1 5l3 3 6-7"
          stroke="rgba(255,255,255,.35)"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // Seen — double tick GREEN
  if (msg.seenAt) {
    return (
      <svg width="18" height="10" viewBox="0 0 18 10" fill="none">
        <path
          d="M1 5l3 3 6-7"
          stroke={S.accent}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M5 5l3 3 6-7"
          stroke={S.accent}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // Delivered — double tick GREY
  return (
    <svg width="18" height="10" viewBox="0 0 18 10" fill="none">
      <path
        d="M1 5l3 3 6-7"
        stroke="rgba(255,255,255,.45)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 5l3 3 6-7"
        stroke="rgba(255,255,255,.45)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/*AVATAR */
const AV_COLORS = [
  { bg: "rgba(0,229,160,.14)", fg: "#00e5a0" },
  { bg: "rgba(96,165,250,.14)", fg: "#60a5fa" },
  { bg: "rgba(167,139,250,.14)", fg: "#a78bfa" },
  { bg: "rgba(251,146,60,.14)", fg: "#fb923c" },
  { bg: "rgba(244,114,182,.14)", fg: "#f472b6" },
  { bg: "rgba(251,191,36,.14)", fg: "#fbbf24" },
];

function getAVColor(name = "") {
  let h = 0;
  for (const c of name) h = c.charCodeAt(0) + ((h << 5) - h);
  return AV_COLORS[Math.abs(h) % AV_COLORS.length];
}

function Avatar({ name = "", src, size = 40, online, dot }) {
  const av = getAVColor(name);
  const ini = initials(name);
  const dsz = Math.round(size * 0.28);
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        flexShrink: 0,
        background: av.bg,
        color: av.fg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: Math.round(size * 0.38),
        fontWeight: 700,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {src ? (
        <img
          src={src}
          alt={name}
          onError={(e) => (e.target.style.display = "none")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            borderRadius: "50%",
          }}
        />
      ) : (
        ini || "?"
      )}
      {dot && (
        <span
          style={{
            position: "absolute",
            bottom: size > 32 ? 1 : 0,
            right: size > 32 ? 1 : 0,
            width: dsz,
            height: dsz,
            borderRadius: "50%",
            background: online ? S.online : S.text3,
            border: `2px solid ${S.sidebar}`,
            boxSizing: "border-box",
          }}
        />
      )}
    </div>
  );
}

const pulse = `@keyframes _p{0%,100%{opacity:.25}50%{opacity:.75}}`;

function SkeletonUserList() {
  return (
    <>
      <style>{pulse}</style>
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "11px 12px",
            animation: `_p 1.5s ${i * 0.12}s ease infinite`,
          }}
        >
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: "50%",
              background: S.bg3,
              flexShrink: 0,
            }}
          />
          <div style={{ flex: 1 }}>
            <div
              style={{
                height: 13,
                background: S.bg3,
                borderRadius: 6,
                width: "55%",
                marginBottom: 7,
              }}
            />
            <div
              style={{
                height: 10,
                background: S.bg4,
                borderRadius: 6,
                width: "38%",
              }}
            />
          </div>
        </div>
      ))}
    </>
  );
}

function SkeletonMessages() {
  return (
    <>
      <style>{pulse}</style>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 6,
          paddingTop: 8,
        }}
      >
        {[120, 200, 90, 160, 110, 220, 80].map((w, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              flexDirection: i % 2 === 0 ? "row" : "row-reverse",
              alignItems: "flex-end",
              gap: 8,
              alignSelf: i % 2 === 0 ? "flex-start" : "flex-end",
              animation: `_p 1.5s ${i * 0.1}s ease infinite`,
            }}
          >
            {i % 2 === 0 && (
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  background: S.bg3,
                  flexShrink: 0,
                }}
              />
            )}
            <div
              style={{
                height: 40,
                width: w,
                borderRadius: 16,
                background: S.bg3,
              }}
            />
          </div>
        ))}
      </div>
    </>
  );
}

/*TYPING DOTS */
function TypingDots() {
  return (
    <>
      <style>{`@keyframes _td{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-5px)}}`}</style>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 4,
          padding: "2px 0",
        }}
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: S.accent,
              display: "inline-block",
              animation: `_td 1.2s ${i * 0.2}s ease infinite`,
            }}
          />
        ))}
      </div>
    </>
  );
}

function UserRow({ user, selected, online, showMsgBtn, onClick, onMessage }) {
  const { unreadMessages, lastMessages, typingUsers } = useChatStore();
  const unread = unreadMessages[user._id] || 0;
  const hasUnread = unread > 0;
  const lastMsg = lastMessages[user._id] || "";
  const isTyping = typingUsers.has(user._id);

  return (
    <div
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 11,
        padding: "10px 10px",
        borderRadius: 14,
        cursor: "pointer",
        transition: "background .15s",
        background: selected
          ? "linear-gradient(135deg, rgba(0,229,160,.13) 0%, rgba(0,229,160,.06) 100%)"
          : "transparent",
        border: selected
          ? "1px solid rgba(0,229,160,.2)"
          : "1px solid transparent",
      }}
      onMouseEnter={(e) => {
        if (!selected) e.currentTarget.style.background = S.bg3;
      }}
      onMouseLeave={(e) => {
        if (!selected) e.currentTarget.style.background = "transparent";
      }}
    >
      {/* Avatar with unread dot overlay */}
      <div style={{ position: "relative", flexShrink: 0 }}>
        <Avatar
          name={user.fullName}
          src={user.profilePic}
          size={46}
          online={online}
          dot
        />
        {hasUnread && (
          <span
            style={{
              position: "absolute",
              top: -2,
              right: -2,
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: S.accent,
              border: `2px solid ${S.sidebar}`,
              boxSizing: "border-box",
              boxShadow: `0 0 6px ${S.accent}`,
            }}
          />
        )}
      </div>

      {/* Name + last message / typing */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 14,
            fontWeight: hasUnread ? 700 : 600,
            color: selected ? S.accent : S.text1,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            marginBottom: 3,
          }}
        >
          {user.fullName}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          {isTyping ? (
            <TypingDots />
          ) : lastMsg ? (
            <span
              style={{
                fontSize: 12,
                color: hasUnread ? S.text2 : S.text3,
                fontWeight: hasUnread ? 600 : 400,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: "100%",
              }}
            >
              {lastMsg}
            </span>
          ) : (
            <span
              style={{
                fontSize: 12,
                color: online ? S.online : S.text3,
                fontWeight: online ? 500 : 400,
              }}
            >
              {online ? "● Online" : "Offline"}
            </span>
          )}
        </div>
      </div>

      {/* Unread badge */}
      {hasUnread && (
        <div
          style={{
            minWidth: 20,
            height: 20,
            borderRadius: 12,
            background: S.accent,
            color: "#000",
            fontSize: 11,
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 6px",
            flexShrink: 0,
            boxShadow: `0 0 8px ${S.accent}50`,
          }}
        >
          {unread > 99 ? "99+" : unread}
        </div>
      )}

      {showMsgBtn && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onMessage();
          }}
          style={{
            padding: "5px 13px",
            borderRadius: 100,
            fontSize: 12,
            fontWeight: 600,
            background: S.accentDim,
            border: `1px solid rgba(0,229,160,.25)`,
            color: S.accent,
            cursor: "pointer",
            flexShrink: 0,
            fontFamily: "inherit",
            transition: "all .2s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(0,229,160,.22)";
            e.currentTarget.style.transform = "scale(1.04)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = S.accentDim;
            e.currentTarget.style.transform = "scale(1)";
          }}
        >
          Message
        </button>
      )}
    </div>
  );
}

function EmptyList({ tab, onSwitch }) {
  return (
    <div style={{ padding: "40px 16px", textAlign: "center" }}>
      <div style={{ fontSize: 36, marginBottom: 12 }}>
        {tab === "chats" ? "💬" : "👥"}
      </div>
      <p
        style={{
          fontSize: 14,
          fontWeight: 500,
          color: S.text1,
          margin: "0 0 6px",
        }}
      >
        {tab === "chats" ? "No conversations yet" : "No contacts found"}
      </p>
      <p style={{ fontSize: 12, color: S.text3, margin: 0 }}>
        {tab === "chats"
          ? "Go to Contacts to start a new chat"
          : "Nobody to show here"}
      </p>
      {tab === "chats" && (
        <button
          onClick={onSwitch}
          style={{
            marginTop: 16,
            padding: "8px 20px",
            borderRadius: 100,
            background: S.accent,
            border: "none",
            color: "#000",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          Find contacts
        </button>
      )}
    </div>
  );
}

function HighlightedText({ text = "", query }) {
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark
        style={{
          background: S.accent,
          color: "#000",
          borderRadius: 3,
          padding: "0 1px",
        }}
      >
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
}

function MessageSearchResults({ query, onOpen }) {
  const { searchResults, isMessageSearching } = useChatStore();

  return (
    <div style={{ marginTop: 8 }}>
      <div
        style={{
          padding: "8px 12px 6px",
          fontSize: 11,
          fontWeight: 600,
          color: S.text3,
          textTransform: "uppercase",
          letterSpacing: ".06em",
        }}
      >
        Messages
      </div>

      {searchResults.length === 0 ? (
        <p
          style={{
            padding: "8px 12px",
            fontSize: 12,
            color: S.text3,
            margin: 0,
          }}
        >
          {isMessageSearching ? "Searching…" : "No messages found"}
        </p>
      ) : (
        searchResults.map((r) => (
          <div
            key={r._id}
            onClick={() => onOpen(r.peer)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 11,
              padding: "9px 10px",
              borderRadius: 14,
              cursor: "pointer",
              transition: "background .15s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = S.bg3)}
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "transparent")
            }
          >
            <Avatar name={r.peer.fullName} src={r.peer.profilePic} size={38} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: 8,
                }}
              >
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: S.text1,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {r.peer.fullName}
                </span>
                <span style={{ fontSize: 10, color: S.text3, flexShrink: 0 }}>
                  {formatMessageTime(r.createdAt)}
                </span>
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: S.text2,
                  marginTop: 2,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {r.isMine && <span style={{ color: S.text3 }}>You: </span>}
                <HighlightedText text={r.text} query={query} />
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

function Sidebar({ search, setSearch, hidden }) {
  const isMobile = useIsMobile();
  const { authUser, logout, uploadProfile, onlineUsers } = useAuthStore();
  const {
    activeTab,
    setActiveTab,
    isSoundEnabled,
    toggleSound,
    chats,
    allContacts,
    setSelectedUser,
    selectedUser,
    isUsersLoading,
    getMyChatPartner,
    getAllContacts,
    searchAllMessages,
    clearMessageSearch,
  } = useChatStore();
  const { playClick } = useKeyboardSound();
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (activeTab === "chats") getMyChatPartner();
    else if (activeTab === "contacts") getAllContacts();
  }, [activeTab]);

  const isMessageSearchActive = search.trim().length >= 2;

  // Debounced server-side message search
  useEffect(() => {
    const q = search.trim();
    if (q.length < 2) {
      clearMessageSearch();
      return;
    }
    const t = setTimeout(() => searchAllMessages(q), 300);
    return () => clearTimeout(t);
  }, [search]);

  const openFromSearch = (peer) => {
    const fullUser =
      [...chats, ...allContacts].find((u) => u._id === peer._id) || peer;
    const q = search.trim();
    setSelectedUser(fullUser);
    setActiveTab("chats");
    // reuse the in-chat search so the matching text is highlighted on open
    useChatStore.setState({ isSearchOpen: true, searchQuery: q });
  };

  const handlePhotoUpload = () => {
    const inp = document.createElement("input");
    inp.type = "file";
    inp.accept = "image/*";
    inp.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      setUploading(true);
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        await uploadProfile({ profilePic: reader.result });
        setUploading(false);
      };
    };
    inp.click();
  };

  const list = activeTab === "chats" ? chats : allContacts;
  const filtered = list.filter((u) =>
    u.fullName.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <aside
      style={{
        width: isMobile ? "100%" : "clamp(260px, 30vw, 320px)",
        flexShrink: 0,
        background: S.sidebar,
        borderRight: isMobile ? "none" : `1px solid ${S.border}`,
        display: hidden ? "none" : "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          background: S.sideHdr,
          borderBottom: `1px solid ${S.border}`,
          padding: "14px 16px",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{ position: "relative", cursor: "pointer", flexShrink: 0 }}
            onClick={handlePhotoUpload}
            title="Change photo"
          >
            <Avatar
              name={authUser?.fullName}
              src={authUser?.profilePic}
              size={42}
              online
              dot
            />
            {uploading && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "50%",
                  background: "rgba(0,0,0,.6)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <SpinnerSVG size={14} color="white" />
              </div>
            )}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: S.text1,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {authUser?.fullName}
            </div>
            <div
              style={{
                fontSize: 11,
                color: S.online,
                marginTop: 2,
                fontWeight: 500,
              }}
            >
              ● Online
            </div>
          </div>

          <HdrBtn
            onClick={() => {
              playClick();
              toggleSound();
            }}
            title={isSoundEnabled ? "Mute" : "Unmute"}
          >
            {isSoundEnabled ? (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke={S.text2}
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07" />
              </svg>
            ) : (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke={S.text2}
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            )}
          </HdrBtn>
          <HdrBtn onClick={logout} title="Logout">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke={S.text2}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </HdrBtn>
        </div>
      </div>

      {activeTab !== "calls" && (
        <div style={{ padding: "10px 12px 6px", flexShrink: 0 }}>
          <div style={{ position: "relative" }}>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke={S.text3}
              strokeWidth="2"
              strokeLinecap="round"
              style={{
                position: "absolute",
                left: 12,
                top: "50%",
                transform: "translateY(-50%)",
                pointerEvents: "none",
              }}
            >
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations…"
              autoComplete="off"
              style={{
                width: "100%",
                background: S.bg3,
                border: `1px solid ${S.border}`,
                borderRadius: 24,
                padding: "9px 14px 9px 34px",
                fontSize: 13,
                color: S.text1,
                outline: "none",
                fontFamily: "inherit",
                transition: "border-color .2s, box-shadow .2s",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "rgba(0,229,160,.35)";
                e.target.style.boxShadow = "0 0 0 3px rgba(0,229,160,.08)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = S.border;
                e.target.style.boxShadow = "none";
              }}
            />
          </div>
        </div>
      )}

      <div
        style={{
          display: "flex",
          gap: 5,
          padding: "8px 12px 10px",
          flexShrink: 0,
        }}
      >
        {["chats", "contacts", "calls"].map((t) => {
          const on = activeTab === t;
          return (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              style={{
                flex: 1,
                padding: "7px 0",
                borderRadius: 24,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                border: on ? "none" : `1px solid ${S.border}`,
                transition: "all .2s",
                fontFamily: "inherit",
                background: on ? S.accent : "transparent",
                color: on ? "#000" : S.text2,
              }}
            >
              {t === "chats"
                ? "Chats"
                : t === "contacts"
                  ? "Contacts"
                  : "Calls"}
            </button>
          );
        })}
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "0 6px 8px" }}>
        {activeTab === "calls" ? (
          <CallHistoryPanel />
        ) : isUsersLoading ? (
          <SkeletonUserList />
        ) : (
          <>
            {filtered.length === 0 && !isMessageSearchActive ? (
              <EmptyList
                tab={activeTab}
                onSwitch={() => setActiveTab("contacts")}
              />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {filtered.map((user) => (
                  <UserRow
                    key={user._id}
                    user={user}
                    selected={selectedUser?._id === user._id}
                    online={onlineUsers.includes(user._id)}
                    showMsgBtn={activeTab === "contacts"}
                    onClick={() => setSelectedUser(user)}
                    onMessage={() => {
                      setSelectedUser(user);
                      setActiveTab("chats");
                    }}
                  />
                ))}
              </div>
            )}

            {isMessageSearchActive && (
              <MessageSearchResults
                query={search.trim()}
                onOpen={openFromSearch}
              />
            )}
          </>
        )}
      </div>
    </aside>
  );
}

/* CALL HISTORY PANEL */
function CallHistoryPanel() {
  const {
    callHistory,
    isCallHistoryLoading,
    fetchCallHistory,
    setSelectedUser,
    setActiveTab,
  } = useChatStore();

  useEffect(() => {
    fetchCallHistory();
  }, []);

  const fmtDuration = (s) => {
    if (!s || s === 0) return null;
    if (s < 60) return `${s}s`;
    return `${Math.floor(s / 60)}m ${s % 60}s`;
  };

  // Group by date
  const groups = callHistory.reduce((acc, call) => {
    const day = new Date(call.createdAt).toDateString();
    if (!acc[day]) acc[day] = [];
    acc[day].push(call);
    return acc;
  }, {});

  if (isCallHistoryLoading) return <SkeletonUserList />;

  if (callHistory.length === 0) {
    return (
      <div style={{ padding: "40px 16px", textAlign: "center" }}>
        <div style={{ fontSize: 36, marginBottom: 12 }}>📞</div>
        <p
          style={{
            fontSize: 14,
            fontWeight: 500,
            color: S.text1,
            margin: "0 0 6px",
          }}
        >
          No calls yet
        </p>
        <p style={{ fontSize: 12, color: S.text3, margin: 0 }}>
          Your call history will appear here
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {Object.entries(groups).map(([day, calls]) => (
        <div key={day}>
          <div
            style={{
              padding: "10px 12px 6px",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <div style={{ flex: 1, height: 1, background: S.border }} />
            <span
              style={{
                fontSize: 11,
                color: S.text3,
                fontWeight: 500,
                whiteSpace: "nowrap",
              }}
            >
              {new Date(day).toDateString() === new Date().toDateString()
                ? "Today"
                : new Date(day).toDateString() ===
                    new Date(Date.now() - 86400000).toDateString()
                  ? "Yesterday"
                  : new Date(day).toLocaleDateString([], {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })}
            </span>
            <div style={{ flex: 1, height: 1, background: S.border }} />
          </div>

          {calls.map((call) => {
            const dur = fmtDuration(call.duration);
            const isVideo = call.type === "video";
            const isOutgoing = call.isCaller;
            const isMissed = call.status === "missed" && !isOutgoing;

            return (
              <div
                key={call._id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 11,
                  padding: "10px 10px",
                  borderRadius: 14,
                  cursor: "pointer",
                  transition: "background .15s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = S.bg3)}
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
              >
                {/* Avatar */}
                <div style={{ position: "relative", flexShrink: 0 }}>
                  <Avatar
                    name={call.peer?.fullName}
                    src={call.peer?.profilePic}
                    size={46}
                  />

                  <div
                    style={{
                      position: "absolute",
                      bottom: -2,
                      right: -2,
                      width: 18,
                      height: 18,
                      borderRadius: "50%",
                      background: S.bg4,
                      border: `1px solid ${S.border}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 9,
                    }}
                  >
                    {isVideo ? "📹" : "📞"}
                  </div>
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: isMissed ? S.red : S.text1,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      marginBottom: 3,
                    }}
                  >
                    {call.peer?.fullName || "Unknown"}
                  </div>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 5 }}
                  >
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={isMissed ? S.red : S.text3}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    >
                      {isOutgoing ? (
                        <>
                          <line x1="7" y1="17" x2="17" y2="7" />
                          <polyline points="7 7 17 7 17 17" />
                        </>
                      ) : (
                        <>
                          <line x1="17" y1="7" x2="7" y2="17" />
                          <polyline points="17 17 7 17 7 7" />
                        </>
                      )}
                    </svg>
                    <span
                      style={{
                        fontSize: 12,
                        color: isMissed ? S.red : S.text3,
                      }}
                    >
                      {isOutgoing
                        ? "Outgoing"
                        : isMissed
                          ? "Missed"
                          : "Incoming"}
                      {dur && ` · ${dur}`}
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-end",
                    gap: 6,
                    flexShrink: 0,
                  }}
                >
                  <span style={{ fontSize: 11, color: S.text3 }}>
                    {new Date(call.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    })}
                  </span>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedUser(call.peer);
                      setActiveTab("chats");
                    }}
                    title="Open chat"
                    style={{
                      padding: "3px 10px",
                      borderRadius: 100,
                      fontSize: 11,
                      fontWeight: 600,
                      background: S.accentDim,
                      border: `1px solid rgba(0,229,160,.2)`,
                      color: S.accent,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      transition: "all .2s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = "rgba(0,229,160,.2)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = S.accentDim)
                    }
                  >
                    Chat
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function HdrBtn({ onClick, title, children }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        background: "transparent",
        border: "none",
        cursor: "pointer",
        width: 32,
        height: 32,
        borderRadius: 8,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        transition: "background .15s",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = S.bg3)}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
      {children}
    </button>
  );
}

/* MESSAGE INPUT  (with typing emit) */
function MessageInput() {
  const isMobile = useIsMobile();
  const [text, setText] = useState("");
  const [img, setImg] = useState(null);
  const fileRef = useRef(null);
  const typingTimer = useRef(null);
  const { authUser } = useAuthStore();

  const {
    sendMessage,
    emitTyping,
    emitStopTyping,
    selectedUser,
    replyingTo,
    clearReply,
  } = useChatStore();
  const { playClick, playMessageSent } = useKeyboardSound();
  const MAX = 200;

  const doSend = async () => {
    if (!text.trim() && !img) return;
    clearTimeout(typingTimer.current);
    emitStopTyping();
    playClick();
    await sendMessage({ text: text.trim(), image: img });
    playMessageSent();
    setText("");
    setImg(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const onKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      doSend();
    }
  };

  const onType = (e) => {
    setText(e.target.value);
    emitTyping();
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => emitStopTyping(), 1500);
  };

  const onFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      toast.error("Images only");
      return;
    }
    const r = new FileReader();
    r.onloadend = () => setImg(r.result);
    r.readAsDataURL(f);
  };

  const can = !!(text.trim() || img);
  const near = text.length > 160;

  return (
    <div
      style={{
        padding: isMobile
          ? "8px 10px calc(10px + env(safe-area-inset-bottom))"
          : "12px 16px 16px",
        borderTop: `1px solid ${S.border}`,
        background: S.chatBg,
        flexShrink: 0,
      }}
    >
      {replyingTo && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 10,
            padding: "8px 12px",
            borderRadius: 12,
            background: S.bg3,
            borderLeft: `3px solid ${S.accent}`,
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: S.accent,
              }}
            >
              Replying to{" "}
              {replyingTo.senderId?.toString() === authUser?._id?.toString()
                ? "yourself"
                : selectedUser?.fullName}
            </div>

            <div
              style={{
                fontSize: 12,
                color: S.text2,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {replyingTo.image && !replyingTo.text
                ? "📷 Photo"
                : replyingTo.text}
            </div>
          </div>

          <button
            onClick={clearReply}
            style={{
              background: "transparent",
              border: "none",
              color: S.text3,
              cursor: "pointer",
              fontSize: 16,
              lineHeight: 1,
              padding: 0,
            }}
          >
            ✕
          </button>
        </div>
      )}
      {img && (
        <div style={{ marginBottom: 10 }}>
          <div style={{ position: "relative", display: "inline-block" }}>
            <img
              src={img}
              alt="preview"
              style={{
                width: 70,
                height: 70,
                objectFit: "cover",
                borderRadius: 10,
                border: `1px solid ${S.border}`,
                display: "block",
              }}
            />
            <button
              onClick={() => {
                setImg(null);
                if (fileRef.current) fileRef.current.value = "";
              }}
              style={{
                position: "absolute",
                top: -8,
                right: -8,
                width: 22,
                height: 22,
                borderRadius: "50%",
                background: S.bg4,
                border: `1px solid ${S.border}`,
                color: S.text1,
                cursor: "pointer",
                fontSize: 13,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "inherit",
              }}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: S.bg3,
          borderRadius: 16,
          border: `1px solid ${S.border}`,
          padding: "8px 8px 8px 16px",
          transition: "border-color .2s, box-shadow .2s",
        }}
        onFocusCapture={(e) => {
          if (e.target.tagName === "INPUT") {
            e.currentTarget.style.borderColor = "rgba(0,229,160,.3)";
            e.currentTarget.style.boxShadow = "0 0 0 3px rgba(0,229,160,.06)";
          }
        }}
        onBlurCapture={(e) => {
          e.currentTarget.style.borderColor = S.border;
          e.currentTarget.style.boxShadow = "none";
        }}
      >
        {/* Attach */}
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          style={{
            background: "transparent",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            flexShrink: 0,
            padding: 2,
            borderRadius: 8,
            transition: "transform .15s",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.transform = "scale(1.15)")
          }
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke={img ? S.accent : S.text2}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
        </button>

        <div style={{ flex: 1, position: "relative" }}>
          <input
            value={text}
            onChange={onType}
            onKeyDown={onKey}
            maxLength={MAX}
            placeholder="Type a message…"
            autoComplete="off"
            style={{
              width: "100%",
              background: "transparent",
              border: "none",
              fontSize: 14,
              color: S.text1,
              outline: "none",
              fontFamily: "inherit",
              paddingRight: near ? 48 : 0,
            }}
          />
          {near && (
            <span
              style={{
                position: "absolute",
                right: 0,
                top: "50%",
                transform: "translateY(-50%)",
                fontSize: 11,
                color: text.length >= MAX ? S.red : S.text3,
              }}
            >
              {text.length}/{MAX}
            </span>
          )}
        </div>

        <button
          onClick={doSend}
          disabled={!can}
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            border: "none",
            cursor: can ? "pointer" : "not-allowed",
            background: can ? S.accent : S.bg4,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            transition: "all .2s",
            boxShadow: can ? "0 2px 12px rgba(0,229,160,.25)" : "none",
          }}
          onMouseEnter={(e) => {
            if (can) {
              e.currentTarget.style.background = S.accent2;
              e.currentTarget.style.transform = "scale(1.06)";
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = can ? S.accent : S.bg4;
            e.currentTarget.style.transform = "scale(1)";
          }}
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill={can ? "#000" : S.text3}
          >
            <path d="M22 2L11 13" />
            <path d="M22 2L15 22 11 13 2 9l20-7z" />
          </svg>
        </button>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={onFile}
          style={{ display: "none" }}
        />
      </div>
    </div>
  );
}

function ProfileModal({ user, isOnline, onClose, onBlockToggle }) {
  if (!user) return null;
  const joined = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString([], {
        year: "numeric",
        month: "long",
      })
    : null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 250,
        padding: 20,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxHeight: "90dvh",
          overflowY: "auto",
          background: S.bg3,
          border: `1px solid ${S.border}`,
          borderRadius: 18,
          padding: "28px 24px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginBottom: 16,
          }}
        >
          <Avatar
            name={user.fullName}
            src={user.profilePic}
            size={88}
            online={isOnline}
            dot
          />
        </div>
        <h2
          style={{
            fontSize: 18,
            fontWeight: 700,
            color: S.text1,
            margin: "0 0 4px",
          }}
        >
          {user.fullName}
        </h2>
        <p
          style={{
            fontSize: 13,
            color: user.isBlocked ? S.red : isOnline ? S.online : S.text3,
            margin: "0 0 18px",
          }}
        >
          {user.isBlocked
            ? "🚫 Blocked"
            : isOnline
              ? "● Online now"
              : "Offline"}
        </p>

        <div
          style={{
            textAlign: "left",
            background: S.bg4,
            borderRadius: 12,
            padding: "14px 16px",
            marginBottom: 20,
          }}
        >
          <div
            style={{
              fontSize: 11,
              color: S.text3,
              textTransform: "uppercase",
              letterSpacing: ".06em",
              marginBottom: 4,
            }}
          >
            Email
          </div>
          <div
            style={{
              fontSize: 14,
              color: S.text1,
              marginBottom: joined ? 14 : 0,
            }}
          >
            {user.email}
          </div>
          {joined && (
            <>
              <div
                style={{
                  fontSize: 11,
                  color: S.text3,
                  textTransform: "uppercase",
                  letterSpacing: ".06em",
                  marginBottom: 4,
                }}
              >
                Member since
              </div>
              <div style={{ fontSize: 14, color: S.text1 }}>{joined}</div>
            </>
          )}
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={onBlockToggle}
            style={{
              flex: 1,
              padding: 10,
              borderRadius: 10,
              border: `1px solid ${S.border}`,
              background: "transparent",
              color: user.isBlocked ? S.accent : S.red,
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            {user.isBlocked ? "Unblock" : "Block"}
          </button>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: 10,
              borderRadius: 10,
              border: "none",
              background: S.accent,
              color: "#000",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function ConfirmModal({
  title,
  message,
  confirmLabel = "Confirm",
  danger = false,
  onConfirm,
  onCancel,
}) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 260,
        padding: 20,
      }}
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxHeight: "90dvh",
          overflowY: "auto",
          background: S.bg3,
          border: `1px solid ${S.border}`,
          borderRadius: 16,
          padding: 22,
        }}
      >
        <h3
          style={{
            fontSize: 16,
            fontWeight: 700,
            color: S.text1,
            margin: "0 0 8px",
          }}
        >
          {title}
        </h3>
        <p
          style={{
            fontSize: 13,
            color: S.text2,
            lineHeight: 1.5,
            margin: "0 0 20px",
          }}
        >
          {message}
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button
            onClick={onCancel}
            style={{
              padding: "9px 16px",
              borderRadius: 10,
              border: `1px solid ${S.border}`,
              background: "transparent",
              color: S.text2,
              fontSize: 13,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            style={{
              padding: "9px 16px",
              borderRadius: 10,
              border: "none",
              background: danger ? S.red : S.accent,
              color: danger ? "#fff" : "#000",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/*CHAT HEADER  */
function ChatHeader({ selectedUser, isOnline, isTyping, onClose }) {
  const isMobile = useIsMobile();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null); // "block" | "clear" | null
  const [calling, setCalling] = useState(null);
  const { socket, authUser } = useAuthStore();
  const {
    isSearchOpen,
    searchQuery,
    toggleSearch,
    closeSearch,
    setSearchQuery,
    blockContact,
    unblockContact,
    clearChat,
  } = useChatStore();
  const menuRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    if (!calling || !socket || !selectedUser) return;
    socket.emit("call:start", {
      to: selectedUser._id,
      type: calling,
      callerName: authUser?.fullName,
      callerPic: authUser?.profilePic,
    });
  }, [calling]);

  useEffect(() => {
    const fn = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target))
        setMenuOpen(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  useEffect(() => {
    if (isSearchOpen) searchRef.current?.focus();
  }, [isSearchOpen]);

  const startCall = (type) => {
    if (selectedUser?.isBlocked) {
      toast.error("Unblock this contact to call them");
      return;
    }
    setCalling(type);
  };

  const handleBlockToggle = async () => {
    if (selectedUser.isBlocked) await unblockContact(selectedUser._id);
    else await blockContact(selectedUser._id);
    setConfirmAction(null);
  };

  const handleClearChat = async () => {
    await clearChat(selectedUser._id);
    setConfirmAction(null);
  };

  const menuItems = [
    { label: "View profile", icon: "👤", action: () => setShowProfile(true) },
    { label: "Search messages", icon: "🔍", action: () => toggleSearch() },
    {
      label: selectedUser?.isBlocked ? "Unblock" : "Block",
      icon: "🚫",
      action: () => setConfirmAction("block"),
      danger: !selectedUser?.isBlocked,
    },
    {
      label: "Clear chat",
      icon: "🗑️",
      action: () => setConfirmAction("clear"),
      danger: true,
    },
  ];

  return (
    <>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: isMobile ? 4 : 12,
          padding: isMobile ? "0 8px" : "0 16px",
          height: 64,
          background: S.sideHdr,
          borderBottom: `1px solid ${S.border}`,
          flexShrink: 0,
          position: "relative",
          boxShadow: "0 2px 12px rgba(0,0,0,.25)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            flex: 1,
            minWidth: 0,
            cursor: "pointer",
          }}
          onClick={() => setShowProfile(true)}
        >
          <div style={{ position: "relative" }}>
            <Avatar
              name={selectedUser?.fullName}
              src={selectedUser?.profilePic}
              size={42}
              online={isOnline}
              dot
            />
          </div>
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: S.text1,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {selectedUser?.fullName}
            </div>
            <div
              style={{
                fontSize: 12,
                marginTop: 1,
                fontWeight: 500,
                color: selectedUser?.isBlocked
                  ? S.red
                  : isTyping
                    ? S.accent
                    : isOnline
                      ? S.online
                      : S.text3,
              }}
            >
              {selectedUser?.isBlocked
                ? "🚫 Blocked"
                : isTyping
                  ? "typing…"
                  : isOnline
                    ? "● Online"
                    : "Offline"}
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            flexShrink: 0,
          }}
        >
          <ChatBtn
            onClick={() => toggleSearch()}
            active={isSearchOpen}
            title="Search messages"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
          </ChatBtn>

          <ChatBtn onClick={() => startCall("audio")} title="Voice call">
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.72A2 2 0 012 .99h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 8.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
            </svg>
          </ChatBtn>

          <ChatBtn onClick={() => startCall("video")} title="Video call">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="23 7 16 12 23 17 23 7" />
              <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
            </svg>
          </ChatBtn>

          <div style={{ position: "relative" }} ref={menuRef}>
            <ChatBtn
              onClick={() => setMenuOpen((v) => !v)}
              active={menuOpen}
              title="More options"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <circle cx="12" cy="5" r="1.5" />
                <circle cx="12" cy="12" r="1.5" />
                <circle cx="12" cy="19" r="1.5" />
              </svg>
            </ChatBtn>

            {menuOpen && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 8px)",
                  right: 0,
                  background: S.bg3,
                  border: `1px solid ${S.border}`,
                  borderRadius: 14,
                  minWidth: 200,
                  zIndex: 100,
                  boxShadow:
                    "0 8px 32px rgba(0,0,0,.4), 0 2px 8px rgba(0,0,0,.3)",
                  overflow: "hidden",
                  animation: "_fd .15s ease both",
                }}
              >
                <style>{`@keyframes _fd{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}}`}</style>
                {menuItems.map((item, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      item.action();
                      setMenuOpen(false);
                    }}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "11px 16px",
                      background: "transparent",
                      border: "none",
                      cursor: "pointer",
                      fontFamily: "inherit",
                      textAlign: "left",
                      fontSize: 14,
                      color: item.danger ? S.red : S.text1,
                      borderTop: i > 0 ? `1px solid ${S.border}` : "none",
                      transition: "background .12s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = S.bg4)
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "transparent")
                    }
                  >
                    <span style={{ fontSize: 16 }}>{item.icon}</span>
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <ChatBtn onClick={onClose} title="Back (Esc)">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </ChatBtn>
        </div>
      </div>

      {isSearchOpen && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 16px",
            background: S.bg3,
            borderBottom: `1px solid ${S.border}`,
            animation: "_fd .15s ease both",
          }}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke={S.text3}
            strokeWidth="2"
            strokeLinecap="round"
            style={{ flexShrink: 0 }}
          >
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            ref={searchRef}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search in conversation…"
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              fontSize: 13,
              color: S.text1,
              fontFamily: "inherit",
            }}
          />
          <button
            onClick={closeSearch}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              color: S.text3,
              fontSize: 18,
              lineHeight: 1,
              padding: 0,
            }}
          >
            ✕
          </button>
        </div>
      )}

      {calling && (
        <CallOverlay
          user={selectedUser}
          type={calling}
          isCaller={true}
          onEnd={() => setCalling(null)}
        />
      )}

      {showProfile && (
        <ProfileModal
          user={selectedUser}
          isOnline={isOnline}
          onClose={() => setShowProfile(false)}
          onBlockToggle={() => {
            setShowProfile(false);
            setConfirmAction("block");
          }}
        />
      )}

      {confirmAction === "block" && (
        <ConfirmModal
          title={
            selectedUser?.isBlocked ? "Unblock contact?" : "Block contact?"
          }
          message={
            selectedUser?.isBlocked
              ? `${selectedUser?.fullName} will be able to message and call you again.`
              : `${selectedUser?.fullName} won't be able to send you messages or call you. They won't be notified.`
          }
          confirmLabel={selectedUser?.isBlocked ? "Unblock" : "Block"}
          danger={!selectedUser?.isBlocked}
          onConfirm={handleBlockToggle}
          onCancel={() => setConfirmAction(null)}
        />
      )}

      {confirmAction === "clear" && (
        <ConfirmModal
          title="Clear this chat?"
          message="All messages in this conversation will be permanently deleted for both of you. This cannot be undone."
          confirmLabel="Clear chat"
          danger
          onConfirm={handleClearChat}
          onCancel={() => setConfirmAction(null)}
        />
      )}
    </>
  );
}

function ChatBtn({ onClick, title, active, children }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        width: 36,
        height: 36,
        borderRadius: 10,
        border: "none",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: active ? S.accentDim : "transparent",
        color: active ? S.accent : S.text2,
        transition: "all .15s",
        flexShrink: 0,
      }}
      onMouseEnter={(e) => {
        if (!active) {
          e.currentTarget.style.background = S.bg3;
          e.currentTarget.style.color = S.text1;
        }
      }}
      onMouseLeave={(e) => {
        if (!active) {
          e.currentTarget.style.background = "transparent";
          e.currentTarget.style.color = S.text2;
        }
      }}
    >
      {children}
    </button>
  );
}

/*INCOMING CALL BANNER  (shown to receiver) */
function IncomingCallBanner({ call, onAccept, onReject }) {
  return (
    <div
      style={{
        position: "fixed",
        top: "max(12px, env(safe-area-inset-top))",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 300,
        width: "calc(100% - 24px)",
        maxWidth: 420,
        background: S.bg3,
        border: `1px solid ${S.border}`,
        borderRadius: 20,
        padding: "14px 16px",
        boxShadow: "0 12px 48px rgba(0,0,0,.6)",
        display: "flex",
        alignItems: "center",
        gap: 12,
        animation: "_fd .2s ease both",
      }}
    >
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: "50%",
          flexShrink: 0,
          animation: "_ring2 1.5s ease infinite",
        }}
      >
        <Avatar name={call.callerName} src={call.callerPic} size={52} />
      </div>
      <style>{`@keyframes _ring2{0%,100%{box-shadow:0 0 0 3px ${S.accent}50}50%{box-shadow:0 0 0 7px ${S.accent}20}}`}</style>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: S.text1 }}>
          {call.callerName}
        </div>
        <div style={{ fontSize: 12, color: S.text2, marginTop: 2 }}>
          {call.type === "video"
            ? "📹 Incoming video call…"
            : "📞 Incoming voice call…"}
        </div>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <button
          onClick={onReject}
          style={{
            width: 44,
            height: 44,
            borderRadius: "50%",
            border: "none",
            background: S.red,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: `0 4px 14px ${S.red}60`,
            transition: "transform .15s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.1)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
            <path d="M23.36 14.6c-.23-.22-5.3-3.8-6.48-3.57-.57.12-1 .56-1.83 1.6-.13.17-.46.54-.7.76a9.67 9.67 0 01-2.15-1.26 9.37 9.37 0 01-1.27-2.14c.23-.25.6-.58.77-.72 1.03-.83 1.47-1.27 1.59-1.84.22-1.18-3.38-6.27-3.6-6.5A2 2 0 008.24.99C6.5.99 1 7.96 1 9.23c0 .08.02 8.65 10.7 13.64C16.1 25 20.7 23 21.6 22.5l.06-.04A2 2 0 0023.36 14.6z" />
          </svg>
        </button>

        <button
          onClick={onAccept}
          style={{
            width: 44,
            height: 44,
            borderRadius: "50%",
            border: "none",
            background: S.accent,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: `0 4px 14px ${S.accent}60`,
            transition: "transform .15s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.1)")}
          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="black">
            <path d="M23.36 14.6c-.23-.22-5.3-3.8-6.48-3.57-.57.12-1 .56-1.83 1.6-.13.17-.46.54-.7.76a9.67 9.67 0 01-2.15-1.26 9.37 9.37 0 01-1.27-2.14c.23-.25.6-.58.77-.72 1.03-.83 1.47-1.27 1.59-1.84.22-1.18-3.38-6.27-3.6-6.5A2 2 0 008.24.99C6.5.99 1 7.96 1 9.23c0 .08.02 8.65 10.7 13.64C16.1 25 20.7 23 21.6 22.5l.06-.04A2 2 0 0023.36 14.6z" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function CallOverlay({ user, type, isCaller, onEnd }) {
  const { socket } = useAuthStore();

  const [status, setStatus] = useState(isCaller ? "Calling…" : "Connecting…");
  const [elapsed, setElapsed] = useState(0);
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [speaker, setSpeaker] = useState(true);

  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const hangupRef = useRef(null);
  const STUN = {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
    ],
  };

  const fmt = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const hangup = (notify = true) => {
    if (notify && socket) socket.emit("call:end", { to: user._id });
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    pcRef.current?.close();
    pcRef.current = null;
    onEnd();
  };
  hangupRef.current = hangup;
  const createPC = (stream) => {
    const pc = new RTCPeerConnection(STUN);
    pcRef.current = pc;

    stream.getTracks().forEach((t) => pc.addTrack(t, stream));

    pc.ontrack = (e) => {
      if (remoteVideoRef.current)
        remoteVideoRef.current.srcObject = e.streams[0];
    };

    pc.onicecandidate = (e) => {
      if (e.candidate && socket) {
        socket.emit("call:ice-candidate", {
          to: user._id,
          candidate: e.candidate,
        });
      }
    };

    pc.onconnectionstatechange = () => {
      const state = pc.connectionState;
      if (state === "connected") setStatus("connected");
      if (["disconnected", "failed", "closed"].includes(state))
        hangupRef.current(false);
    };

    return pc;
  };

  useEffect(() => {
    if (!socket) return;
    let cancelled = false;

    const startMedia = async () => {
      if (!window.isSecureContext) {
        toast.error(
          "Calls need a secure connection. Open this app via https:// or localhost to use camera/mic.",
          { duration: 6000 },
        );
        hangupRef.current(false);
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        toast.error(
          "Your browser doesn't support camera or microphone access.",
        );
        hangupRef.current(false);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: type === "video",
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        localStreamRef.current = stream;
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;

        const pc = createPC(stream);

        if (isCaller) {
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socket.emit("call:offer", { to: user._id, offer, type });
        }
      } catch (err) {
        if (cancelled) return;
        console.error("Media error:", err);

        if (err.name === "NotAllowedError") {
          toast.error("Please allow microphone/camera access and try again.");
        } else if (err.name === "NotFoundError") {
          toast.error("No microphone or camera found on this device.");
        } else {
          toast.error("Could not start call: " + err.message);
        }
        hangupRef.current(false);
      }
    };

    startMedia();

    const onOffer = async ({ offer, from }) => {
      const pc = pcRef.current;
      if (!pc || isCaller) return;
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit("call:answer", { to: from, answer });
    };

    const onAnswer = async ({ answer }) => {
      const pc = pcRef.current;
      if (!pc) return;
      await pc.setRemoteDescription(new RTCSessionDescription(answer));
    };

    const onIce = async ({ candidate }) => {
      const pc = pcRef.current;
      if (!pc) return;
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch {}
    };

    const onEnded = () => hangupRef.current(false);

    socket.on("call:offer", onOffer);
    socket.on("call:answer", onAnswer);
    socket.on("call:ice-candidate", onIce);
    socket.on("call:ended", onEnded);
    socket.on("call:rejected", onEnded);

    return () => {
      cancelled = true;
      socket.off("call:offer", onOffer);
      socket.off("call:answer", onAnswer);
      socket.off("call:ice-candidate", onIce);
      socket.off("call:ended", onEnded);
      socket.off("call:rejected", onEnded);

      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      pcRef.current?.close();
    };
  }, [socket]);

  useEffect(() => {
    if (status !== "connected") return;
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [status]);

  const toggleMute = () => {
    localStreamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = muted;
    });
    setMuted((v) => !v);
  };

  const toggleCam = () => {
    localStreamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = camOff;
    });
    setCamOff((v) => !v);
  };

  const isVideo = type === "video";
  const isConnected = status === "connected";

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        background: isVideo ? "#000" : "#111B21",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Voice Call Background */}
      {!isVideo && (
        <>
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: user?.profilePic
                ? `url(${user.profilePic})`
                : "none",
              backgroundSize: "cover",
              backgroundPosition: "center",
              filter: "blur(35px)",
              transform: "scale(1.2)",
              opacity: 0.4,
            }}
          />

          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(to bottom, rgba(0,0,0,.7), rgba(0,0,0,.85))",
            }}
          />
        </>
      )}

      {/* Video Call Remote Stream */}
      {isVideo && (
        <>
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              zIndex: 0,
              background: "#000",
            }}
          />

          {/* Bottom Gradient */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: 240,
              background:
                "linear-gradient(to top, rgba(0,0,0,.9), rgba(0,0,0,0))",
              zIndex: 1,
              pointerEvents: "none",
            }}
          />

          {/* Local Video */}
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            style={{
              position: "absolute",
              top: "max(16px, env(safe-area-inset-top))",
              right: 16,
              width: "clamp(88px, 26vw, 120px)",
              height: "clamp(132px, 39vw, 180px)",
              borderRadius: 16,
              objectFit: "cover",
              zIndex: 5,
              border: "2px solid rgba(255,255,255,.15)",
              boxShadow: "0 8px 30px rgba(0,0,0,.5)",
              background: "#222",
            }}
          />
        </>
      )}

      {!isVideo && <audio ref={remoteVideoRef} autoPlay />}

      {/* Contact Info */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          textAlign: "center",
          display: isVideo && isConnected ? "none" : "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: 140,
            height: 140,
            borderRadius: "50%",
            overflow: "hidden",
            marginBottom: 24,
            boxShadow: "0 10px 40px rgba(0,0,0,.4)",
            animation: "_pulse 2s infinite",
          }}
        >
          <Avatar name={user?.fullName} src={user?.profilePic} size={140} />
        </div>

        <style>{`
        @keyframes _pulse{
          0%,100%{
            transform:scale(1);
          }
          50%{
            transform:scale(1.04);
          }
        }
      `}</style>

        <div
          style={{
            fontSize: "clamp(22px, 7vw, 32px)",
            fontWeight: 700,
            color: "#fff",
            marginBottom: 8,
          }}
        >
          {user?.fullName}
        </div>

        <div
          style={{
            fontSize: 16,
            color: "#D1D5DB",
            marginBottom: 8,
          }}
        >
          {isConnected ? fmt(elapsed) : status}
        </div>

        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: 13,
            color: "rgba(255,255,255,.65)",
            letterSpacing: ".02em",
          }}
        >
          <CallIcon name={isVideo ? "video" : "phone"} size={14} />
          {isVideo ? "Video call" : "Voice call"}
        </div>
      </div>

      {/* Video Timer */}
      {isVideo && isConnected && (
        <div
          style={{
            position: "absolute",
            top: 30,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 6,
            background: "rgba(0,0,0,.45)",
            backdropFilter: "blur(12px)",
            padding: "8px 18px",
            borderRadius: 999,
            color: "#fff",
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          {fmt(elapsed)}
        </div>
      )}

      {/* Controls */}
      <div
        style={{
          position: "absolute",
          bottom: "max(28px, calc(env(safe-area-inset-bottom) + 20px))",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 10,
          display: "flex",
          alignItems: "flex-start",
          gap: "clamp(14px, 5vw, 28px)",
        }}
      >
        <CallControlButton
          label="Mute"
          icon={muted ? "micOff" : "mic"}
          active={muted}
          onClick={toggleMute}
        />

        {!isVideo && (
          <CallControlButton
            label="Speaker"
            icon={speaker ? "speaker" : "speakerOff"}
            active={!speaker}
            onClick={() => setSpeaker((v) => !v)}
          />
        )}

        {isVideo && (
          <CallControlButton
            label="Camera"
            icon={camOff ? "videoOff" : "video"}
            active={camOff}
            onClick={toggleCam}
          />
        )}

        <CallControlButton
          label="End"
          icon="phone"
          danger
          onClick={() => hangup(true)}
        />
      </div>
    </div>
  );
}
function CallCtrlBtn({ onClick, active, title, children }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 3,
        width: 56,
        height: 56,
        borderRadius: "50%",
        border: "none",
        cursor: "pointer",
        background: active ? S.accentDim : "rgba(255,255,255,.08)",
        color: active ? S.accent : "white",
        fontFamily: "inherit",
        transition: "all .15s",
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.background = active
          ? S.accentDim
          : "rgba(255,255,255,.15)")
      }
      onMouseLeave={(e) =>
        (e.currentTarget.style.background = active
          ? S.accentDim
          : "rgba(255,255,255,.08)")
      }
    >
      {children}
    </button>
  );
}

function CallManager() {
  const { socket } = useAuthStore();

  const [incoming, setIncoming] = useState(null);
  const [active, setActive] = useState(null);

  useEffect(() => {
    if (!socket) return;

    const onIncoming = ({
      from,
      callerName,
      callerPic,
      type,
      offer,
      callId,
    }) => {
      console.log("Incoming call:", {
        from,
        callerName,
        type,
        callId,
      });

      setIncoming({
        callerId: from,
        callerName,
        callerPic,
        type,
        offer,
        callId,
      });
    };

    const onEnded = (data) => {
      console.log("Call ended:", data);

      setIncoming(null);
      setActive(null);
    };

    socket.on("call:incoming", onIncoming);
    socket.on("call:ended", onEnded);

    return () => {
      socket.off("call:incoming", onIncoming);
      socket.off("call:ended", onEnded);
    };
  }, [socket]);

  const acceptCall = () => {
    if (!incoming || !socket) return;

    console.log("Accepting call:", incoming);

    socket.emit("call:accept", {
      to: incoming.callerId,
      callId: incoming.callId,
    });

    setActive({
      user: {
        _id: incoming.callerId,
        fullName: incoming.callerName,
        profilePic: incoming.callerPic,
      },
      type: incoming.type,
      isCaller: false,
      offer: incoming.offer,
      callId: incoming.callId,
    });

    setIncoming(null);
  };

  const rejectCall = () => {
    if (!incoming || !socket) return;

    socket.emit("call:reject", {
      to: incoming.callerId,
      callId: incoming.callId,
    });

    setIncoming(null);
  };

  const endCall = () => {
    if (active?.user?._id) {
      socket.emit("call:end", {
        to: active.user._id,
        callId: active.callId,
      });
    }

    setActive(null);
  };

  return (
    <>
      {incoming && !active && (
        <IncomingCallBanner
          call={incoming}
          onAccept={acceptCall}
          onReject={rejectCall}
        />
      )}

      {active && (
        <CallOverlay
          user={active.user}
          type={active.type}
          isCaller={active.isCaller}
          offer={active.offer}
          callId={active.callId}
          onEnd={endCall}
        />
      )}
    </>
  );
}

const REACTION_EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

function ReplyQuote({ reply, authorName, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        borderLeft: `3px solid ${S.accent}`,
        background: "rgba(0,0,0,.2)",
        borderRadius: 8,
        padding: "6px 10px",
        marginBottom: 6,
        cursor: "pointer",
        maxWidth: "100%",
      }}
    >
      <div
        style={{
          fontSize: 11,
          fontWeight: 700,
          color: S.accent,
          marginBottom: 2,
        }}
      >
        {authorName}
      </div>
      <div
        style={{
          fontSize: 12,
          color: S.text2,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {reply.image && !reply.text ? "📷 Photo" : reply.text}
      </div>
    </div>
  );
}

function MessageActions({
  isMine,
  compact,
  pickerOpen,
  onTogglePicker,
  onReply,
  onPick,
}) {
  const size = compact ? 34 : 26;
  const btn = {
    width: size,
    height: size,
    borderRadius: "50%",
    border: `1px solid ${S.border}`,
    background: S.bg4,
    color: S.text2,
    cursor: "pointer",
    fontSize: compact ? 16 : 13,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "inherit",
    padding: 0,
  };

  const placement = compact
    ? { top: "100%", paddingTop: 4, [isMine ? "right" : "left"]: 0 }
    : {
        top: "50%",
        transform: "translateY(-50%)",
        [isMine ? "right" : "left"]: "100%",
        [isMine ? "paddingRight" : "paddingLeft"]: 6,
      };

  const pickerPlacement = compact
    ? { top: "100%", paddingTop: 6 }
    : { bottom: "100%", paddingBottom: 6 };

  return (
    <div
      data-reaction-ui
      onClick={(e) => e.stopPropagation()}
      style={{
        position: "absolute",
        display: "flex",
        gap: 4,
        zIndex: 15,
        ...placement,
      }}
    >
      <button type="button" style={btn} title="Reply" onClick={onReply}>
        ↩
      </button>
      <button type="button" style={btn} title="React" onClick={onTogglePicker}>
        😊
      </button>

      {pickerOpen && (
        <div
          style={{
            position: "absolute",
            [isMine ? "right" : "left"]: 0,
            ...pickerPlacement,
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 2,
              padding: "6px 8px",
              background: S.bg3,
              border: `1px solid ${S.border}`,
              borderRadius: 24,
              boxShadow: "0 8px 24px rgba(0,0,0,.4)",
            }}
          >
            {REACTION_EMOJIS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => onPick(e)}
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  fontSize: compact ? 24 : 20,
                  padding: "2px 4px",
                }}
              >
                {e}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ReactionChips({ reactions = [], myId, onToggle }) {
  if (reactions.length === 0) return null;

  const grouped = Object.values(
    reactions.reduce((acc, r) => {
      const g = (acc[r.emoji] ||= { emoji: r.emoji, count: 0, mine: false });
      g.count++;
      if (r.userId?.toString() === myId) g.mine = true;
      return acc;
    }, {}),
  );

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 6 }}>
      {grouped.map((g) => (
        <button
          key={g.emoji}
          onClick={() => onToggle(g.emoji)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            padding: "2px 8px",
            borderRadius: 12,
            fontSize: 12,
            cursor: "pointer",
            fontFamily: "inherit",
            color: S.text1,
            background: g.mine ? S.accentDim : "rgba(255,255,255,.06)",
            border: `1px solid ${g.mine ? "rgba(0,229,160,.35)" : S.border}`,
          }}
        >
          <span>{g.emoji}</span>
          {g.count > 1 && <span style={{ fontSize: 11 }}>{g.count}</span>}
        </button>
      ))}
    </div>
  );
}

/*CHAT AREA */
function ChatArea() {
  const {
    selectedUser,
    setSelectedUser,
    messages,
    isMessagesLoading,
    getMessagesByUserId,
    subscribeToMessage,
    unsubscribeFromMessage,
    typingUsers,
    isSearchOpen,
    searchQuery,
    setReplyingTo,
    reactToMessage,
  } = useChatStore();
  const isMobile = useIsMobile();
  const canHover = useCanHover();
  const { authUser, onlineUsers } = useAuthStore();
  const bottomRef = useRef(null);
  const isOnline = onlineUsers.includes(selectedUser?._id);
  const isTyping = typingUsers.has(selectedUser?._id);
  const [hoverId, setHoverId] = useState(null);
  const [pickerId, setPickerId] = useState(null);

  useEffect(() => {
    getMessagesByUserId(selectedUser._id);
  }, [selectedUser._id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    const fn = (e) => {
      if (e.key === "Escape") setSelectedUser(null);
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, []);

  useEffect(() => {
    if (!pickerId) return;
    const close = (e) => {
      if (!e.target.closest("[data-reaction-ui]")) setPickerId(null);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [pickerId]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
      }}
    >
      <ChatHeader
        selectedUser={selectedUser}
        isOnline={isOnline}
        isTyping={isTyping}
        onClose={() => setSelectedUser(null)}
      />

      {/* Messages */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: isMobile ? "12px 10px" : "20px 24px",
          display: "flex",
          flexDirection: "column",
          gap: 0,
          background: `radial-gradient(ellipse at top left, rgba(0,229,160,.03) 0%, transparent 60%), ${S.chatBg}`,
        }}
      >
        {isMessagesLoading ? (
          <SkeletonMessages />
        ) : messages.length === 0 ? (
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              gap: 12,
              margin: "auto 0",
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 20,
                background: "rgba(0,229,160,.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 28,
              }}
            >
              👋
            </div>
            <p
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: S.text1,
                margin: 0,
              }}
            >
              Say hello to {selectedUser?.fullName}
            </p>
            <p
              style={{
                fontSize: 13,
                color: S.text3,
                maxWidth: 260,
                margin: 0,
                lineHeight: 1.6,
              }}
            >
              This is the beginning of your conversation.
            </p>
          </div>
        ) : (
          <>
            {messages.map((msg, i) => {
              const isMine =
                msg.senderId?.toString() === authUser?._id?.toString();
              const pSender = messages[i - 1]?.senderId?.toString();
              const nSender = messages[i + 1]?.senderId?.toString();
              const newGroup = pSender !== msg.senderId?.toString();
              const lastGrp = nSender !== msg.senderId?.toString();
              const q = searchQuery.trim().toLowerCase();
              const isMatch = !q || msg.text?.toLowerCase().includes(q);
              return (
                <div
                  key={msg._id}
                  id={`msg-${msg._id}`}
                  onMouseEnter={() => canHover && setHoverId(msg._id)}
                  onMouseLeave={() =>
                    canHover && setHoverId((h) => (h === msg._id ? null : h))
                  }
                  onClick={() => {
                    if (!canHover)
                      setHoverId((h) => (h === msg._id ? null : msg._id));
                  }}
                  style={{
                    display: "flex",
                    flexDirection: isMine ? "row-reverse" : "row",
                    alignItems: "flex-end",
                    gap: 8,
                    maxWidth: isMobile ? "88%" : "70%",
                    alignSelf: isMine ? "flex-end" : "flex-start",
                    marginTop: newGroup ? 14 : 3,
                  }}
                >
                  <div
                    style={{
                      width: 28,
                      flexShrink: 0,
                      visibility: !isMine && lastGrp ? "visible" : "hidden",
                    }}
                  >
                    {!isMine && lastGrp && (
                      <Avatar
                        name={selectedUser?.fullName}
                        src={selectedUser?.profilePic}
                        size={28}
                      />
                    )}
                  </div>
                  <div
                    style={{
                      position: "relative",
                      padding: "10px 14px 8px",
                      wordBreak: "break-word",
                      borderRadius: isMine
                        ? "18px 18px 4px 18px"
                        : "18px 18px 18px 4px",
                      background: isMine ? S.sent : S.recv,
                      border: `1px solid ${isMine ? S.sentBorder : S.recvBorder}`,
                      opacity: msg.isOptimistic
                        ? 0.6
                        : isSearchOpen && q && !isMatch
                          ? 0.3
                          : 1,
                      transition: "opacity .2s",
                      boxShadow: isMine
                        ? "0 2px 12px rgba(0,229,160,.12)"
                        : "0 2px 12px rgba(0,229,160,.06)",
                    }}
                  >
                    {hoverId === msg._id && !msg.isOptimistic && (
                      <MessageActions
                        isMine={isMine}
                        pickerOpen={pickerId === msg._id}
                        onTogglePicker={() =>
                          setPickerId((p) => (p === msg._id ? null : msg._id))
                        }
                        onReply={() => {
                          setReplyingTo(msg);
                          setPickerId(null);
                        }}
                        onPick={(emoji) => {
                          reactToMessage(msg._id, emoji);
                          setPickerId(null);
                        }}
                      />
                    )}

                    {msg.replyTo && (
                      <ReplyQuote
                        reply={msg.replyTo}
                        authorName={
                          msg.replyTo.senderId?.toString() ===
                          authUser?._id?.toString()
                            ? "You"
                            : selectedUser?.fullName
                        }
                        onClick={() =>
                          document
                            .getElementById(`msg-${msg.replyTo._id}`)
                            ?.scrollIntoView({
                              behavior: "smooth",
                              block: "center",
                            })
                        }
                      />
                    )}
                    {msg.image && (
                      <img
                        src={msg.image}
                        alt=""
                        style={{
                          display: "block",
                          maxWidth: 220,
                          width: "100%",
                          borderRadius: 10,
                          marginBottom: msg.text ? 8 : 3,
                        }}
                      />
                    )}
                    {msg.text && (
                      <p
                        style={{
                          margin: 0,
                          fontSize: 14,
                          color: S.text1,
                          lineHeight: 1.55,
                        }}
                      >
                        {isSearchOpen && q
                          ? highlightMatch(msg.text, q)
                          : msg.text}
                      </p>
                    )}
                    {/* Message time and read status */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        alignItems: "center",
                        gap: 3,
                        marginTop: 5,
                      }}
                    >
                      <span
                        style={{ fontSize: 10, color: "rgba(255,255,255,.35)" }}
                      >
                        {formatMessageTime(msg.createdAt)}
                      </span>

                      {isMine && <Ticks msg={msg} />}
                    </div>

                    {/* Message reactions */}
                    <ReactionChips
                      reactions={msg.reactions}
                      myId={authUser?._id?.toString()}
                      onToggle={(emoji) => reactToMessage(msg._id, emoji)}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                </div>
              );
            })}

            {/* Typing indicator bubble */}
            {isTyping && (
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  gap: 8,
                  alignSelf: "flex-start",
                  marginTop: 14,
                  maxWidth: isMobile ? "88%" : "70%",
                }}
              >
                <Avatar
                  name={selectedUser?.fullName}
                  src={selectedUser?.profilePic}
                  size={28}
                />
                <div
                  style={{
                    padding: "12px 16px",
                    borderRadius: "18px 18px 18px 4px",
                    background: S.recv,
                    border: `1px solid ${S.recvBorder}`,
                    boxShadow: "0 2px 12px rgba(0,229,160,.06)",
                  }}
                >
                  <TypingDots />
                </div>
              </div>
            )}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      <MessageInput />
    </div>
  );
}

function highlightMatch(text, q) {
  const idx = text.toLowerCase().indexOf(q);
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark
        style={{
          background: S.accent,
          color: "#000",
          borderRadius: 3,
          padding: "0 1px",
        }}
      >
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

/*NO CONVERSATION PLACEHOLDER */
function NoConversation() {
  const { setActiveTab } = useChatStore();
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: `radial-gradient(ellipse at center, rgba(0,229,160,.04) 0%, transparent 65%), ${S.mainBg}`,
        textAlign: "center",
        gap: 18,
        padding: 48,
      }}
    >
      <div
        style={{
          width: 80,
          height: 80,
          borderRadius: 26,
          background: "rgba(0,229,160,.1)",
          border: "1px solid rgba(0,229,160,.15)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 36,
          boxShadow: "0 0 40px rgba(0,229,160,.08)",
        }}
      >
        💬
      </div>
      <div>
        <h2
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: S.text1,
            margin: "0 0 10px",
          }}
        >
          Select a conversation
        </h2>
        <p
          style={{
            fontSize: 14,
            color: S.text2,
            maxWidth: 300,
            margin: "0 0 24px",
            lineHeight: 1.7,
          }}
        >
          Choose a contact from the sidebar to start chatting or continue where
          you left off.
        </p>
        <button
          onClick={() => setActiveTab("contacts")}
          style={{
            padding: "11px 28px",
            borderRadius: 100,
            fontSize: 14,
            fontWeight: 700,
            background: S.accent,
            border: "none",
            color: "#000",
            cursor: "pointer",
            fontFamily: "inherit",
            transition: "all .2s",
            boxShadow: "0 4px 20px rgba(0,229,160,.3)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = S.accent2;
            e.currentTarget.style.transform = "translateY(-2px)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = S.accent;
            e.currentTarget.style.transform = "translateY(0)";
          }}
        >
          Find contacts
        </button>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 7,
          padding: "8px 16px",
          borderRadius: 100,
          background: "rgba(255,255,255,.03)",
          border: `1px solid ${S.border}`,
        }}
      >
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: S.online,
            boxShadow: `0 0 6px ${S.online}`,
          }}
        />
        <span style={{ fontSize: 12, color: S.text3 }}>
          End-to-end encrypted · Real-time delivery
        </span>
      </div>
    </div>
  );
}

function SpinnerSVG({ size = 16, color = "#000" }) {
  return (
    <>
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        style={{ animation: "_spin .7s linear infinite" }}
      >
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
      </svg>
      <style>{`@keyframes _spin{to{transform:rotate(360deg)}}`}</style>
    </>
  );
}

export default function ChatPage() {
  const { selectedUser, subscribeToMessage, unsubscribeFromMessage } =
    useChatStore();
  const socket = useAuthStore((s) => s.socket);
  const [search, setSearch] = useState("");
  const isMobile = useIsMobile();

  useEffect(() => {
    if (!socket) return;
    subscribeToMessage();
    return () => unsubscribeFromMessage();
  }, [socket]);

  return (
    <div
      className="app-shell"
      style={{
        display: "flex",
        background: S.mainBg,
        overflow: "hidden",
        fontFamily: "'DM Sans',sans-serif",
      }}
    >
      <CallManager />
      <Sidebar
        search={search}
        setSearch={setSearch}
        hidden={isMobile && !!selectedUser}
      />
      <main
        style={{
          flex: 1,
          display: isMobile && !selectedUser ? "none" : "flex",
          flexDirection: "column",
          minWidth: 0,
          background: S.mainBg,
        }}
      >
        {selectedUser ? <ChatArea /> : <NoConversation />}
      </main>
    </div>
  );
}
