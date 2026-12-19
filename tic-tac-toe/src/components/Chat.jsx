import { useState, useEffect, useRef } from 'react'
import './Chat.css'

const QUICK_MSGS = ['Good move! 👏', 'Nooo! 😱', 'GG! 🤝', 'Haha! 😂', 'Your turn ⏰', '🔥🔥🔥']

export default function Chat({ messages, myId, myName, onSend, onClose }) {
  const [text, setText]   = useState('')
  const bottomRef         = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = () => {
    if (!text.trim()) return
    onSend(text.trim())
    setText('')
  }

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <span>💬 Chat</span>
        <button className="chat-close" onClick={onClose}>✕</button>
      </div>

      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="chat-empty">No messages yet. Say hi! 👋</div>
        )}
        {messages.map((m, i) => {
          const isMe = m.id === myId || m.name === myName
          return (
            <div key={i} className={`chat-msg ${isMe ? 'msg-me' : 'msg-them'}`}>
              {!isMe && <div className="msg-name">{m.name}</div>}
              <div className="msg-bubble">{m.msg}</div>
              <div className="msg-time">{new Date(m.time).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}</div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* Quick replies */}
      <div className="quick-msgs">
        {QUICK_MSGS.map((q, i) => (
          <button key={i} className="quick-pill" onClick={() => onSend(q)}>{q}</button>
        ))}
      </div>

      <div className="chat-input-row">
        <input
          className="chat-input"
          placeholder="Type a message..."
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          maxLength={120}
        />
        <button className="chat-send" onClick={send}>➤</button>
      </div>
    </div>
  )
}
