import { useState } from "react";
import { Bot, Check, Send, Sparkles, UserRound } from "lucide-react";
import { FeaturePage, Card } from "./_shared";
import type { ChatMessage } from "../types";
export function HealthBotPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "bot-1",
      role: "bot",
      text: "This is a scripted chat demo. No AI model or medical assessment is connected. Use fictional notes only.",
      createdAt: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const send = (text = input) => {
    if (!text.trim()) return;
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text,
      createdAt: new Date().toISOString(),
    };
    const reply: ChatMessage = {
      id: `bot-${Date.now()}`,
      role: "bot",
      text: "This message is visible only in the current chat session. It has not been saved to a journal or assessed by an AI model.",
      createdAt: new Date().toISOString(),
    };
    setMessages((current) => [...current, userMessage, reply]);
    setInput("");
  };
  return (
    <>
      <FeaturePage
        eyebrow="JOURNAL CHAT DEMO"
        title="Try the journal interface."
        description="Scripted replies only. Messages disappear when you leave this page."
      />
      <Card className="chat-card">
        <div className="chat-head">
          <div className="bot-avatar">
            <Bot size={20} />
          </div>
          <div>
            <strong>MedSync Health Bot</strong>
            <small>Here to help you reflect</small>
          </div>
          <span className="online-dot" />
        </div>
        <div className="chat-body">
          {messages.map((message) => (
            <div
              className={
                message.role === "bot"
                  ? "chat-message bot"
                  : "chat-message user"
              }
              key={message.id}
            >
              {message.role === "bot" ? <Sparkles size={15} /> : null}
              <p>{message.text}</p>
              {message.role === "user" ? <UserRound size={15} /> : null}
            </div>
          ))}
        </div>
        <div className="quick-prompts">
          <button type="button" onClick={() => send("Summarise my week")}>
            Summarise my week
          </button>
          <button
            type="button"
            onClick={() => send("Prepare for my appointment")}
          >
            Prepare for my appointment
          </button>
          <button type="button" onClick={() => send("Log a symptom")}>
            Log a symptom
          </button>
        </div>
        <div className="chat-input">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") send();
            }}
            placeholder="Write a note or ask a question..."
            aria-label="Health Bot message"
          />
          <button type="button" aria-label="Send" onClick={() => send()}>
            <Send size={17} />
          </button>
        </div>
        <div className="journal-summary">
          <Check size={15} />
          <span>
            <strong>Journal summary:</strong> Not connected. No patterns have been assessed.
          </span>
        </div>
        <p className="safety-note">
          MedSync Health Bot is not medical advice. For urgent concerns, contact
          a qualified healthcare professional.
        </p>
        <p className="safety-note">This journal demo does not assess urgency. For urgent symptoms or concerns, contact a qualified healthcare professional or local emergency services.</p>
      </Card>
    </>
  );
}
