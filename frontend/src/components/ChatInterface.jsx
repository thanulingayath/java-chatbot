import React, { useState, useEffect, useRef } from 'react';
import {
  Coffee,
  Send,
  Plus,
  PanelLeft,
  Sun,
  Moon,
  LogOut,
  Copy,
  Check,
  RotateCcw,
  ChevronRight,
  Code2,
  Cpu,
  Database,
  Server,
  ShieldAlert,
  Sparkles,
  ArrowUpRight,
  MessageSquare,
  ExternalLink,
  BookOpen,
  X,
} from 'lucide-react';
import { getOfflineAnswer } from '../utils/offlineKnowledge';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '');

const TOPIC_MODULES = [
  {
    id: 'core-java',
    title: 'Core Java',
    icon: Coffee,
    questions: [
      'What is the difference between JDK, JRE, and JVM?',
      'String vs StringBuilder vs StringBuffer?',
      'What is the Java Stream API?',
      'What are Records in Java?',
    ],
  },
  {
    id: 'oop-collections',
    title: 'OOP & Collections',
    icon: Code2,
    questions: [
      'What are the four pillars of OOP?',
      'Abstract class vs interface?',
      'ArrayList vs LinkedList?',
      'How does HashMap work internally?',
    ],
  },
  {
    id: 'multithreading-exceptions',
    title: 'Threads & Exceptions',
    icon: Cpu,
    questions: [
      'What is deadlock in Java and how do you prevent it?',
      'What are virtual threads in Java 21?',
      'Checked vs unchecked exceptions?',
      'What is try-with-resources in Java?',
    ],
  },
  {
    id: 'jdbc-sql-postgres',
    title: 'JDBC, SQL & Postgres',
    icon: Database,
    questions: [
      'Statement vs PreparedStatement?',
      'What are the different types of SQL JOINs?',
      'What is MVCC in PostgreSQL?',
      'What is the difference between DELETE, TRUNCATE, and DROP?',
    ],
  },
  {
    id: 'servlets-jsp',
    title: 'Servlets & JSP',
    icon: Server,
    questions: [
      'What is the Servlet lifecycle?',
      'What is the difference between forward() and sendRedirect()?',
      'What is the JSP lifecycle?',
      'What is JSTL in JSP?',
    ],
  },
  {
    id: 'hibernate-jpa',
    title: 'Hibernate & JPA',
    icon: BookOpen,
    questions: [
      'What is the difference between JPA and Hibernate?',
      'What are the four Entity lifecycle states in Hibernate and JPA?',
      'LAZY vs EAGER fetching in JPA?',
      'What is the N+1 select problem in Hibernate?',
    ],
  },
  {
    id: 'spring-boot',
    title: 'Spring & Spring Boot',
    icon: Sparkles,
    questions: [
      'Spring vs Spring Boot?',
      'What is IoC and Dependency Injection?',
      'How does Spring Boot Auto-Configuration work?',
      'How does @Transactional work in Spring and Hibernate?',
    ],
  },
];

const STARTER_CARDS = [
  {
    category: 'Collections',
    icon: Code2,
    question: 'ArrayList vs LinkedList?',
  },
  {
    category: 'Collections',
    icon: Sparkles,
    question: 'What is HashMap?',
  },
  {
    category: 'Multithreading',
    icon: Cpu,
    question: 'What are virtual threads in Java?',
  },
  {
    category: 'JDBC',
    icon: Database,
    question: 'Statement vs PreparedStatement?',
  },
  {
    category: 'Servlets',
    icon: Server,
    question: 'What is the Servlet lifecycle?',
  },
  {
    category: 'Exceptions',
    icon: ShieldAlert,
    question: 'Checked vs unchecked exceptions?',
  },
];

function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="code-block">
      <div className="code-block-header">
        <span className="code-block-lang">{language || 'java'}</span>
        <button type="button" onClick={handleCopy} className="code-copy-btn">
          {copied ? <Check size={12} /> : <Copy size={12} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderInline(str) {
  if (!str) return null;
  const parts = [];
  let lastIndex = 0;
  const regex = /(`([^`]+)`|\*\*([\s\S]+?)\*\*|\*([^*\n]+)\*|\[([^\]]+)\]\(([^)]+)\))/g;
  let match;

  while ((match = regex.exec(str)) !== null) {
    if (match.index > lastIndex) {
      parts.push(str.substring(lastIndex, match.index));
    }

    if (match[2] !== undefined) {
      parts.push(
        <code key={match.index} className="md-inline-code">
          {match[2]}
        </code>
      );
    } else if (match[3] !== undefined) {
      parts.push(
        <strong key={match.index} className="md-bold">
          {renderInline(match[3])}
        </strong>
      );
    } else if (match[4] !== undefined) {
      parts.push(<em key={match.index}>{renderInline(match[4])}</em>);
    } else if (match[5] !== undefined) {
      parts.push(
        <a
          key={match.index}
          href={match[6]}
          target="_blank"
          rel="noopener noreferrer"
          className="md-link"
        >
          {match[5]}
          <ExternalLink size={12} />
        </a>
      );
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < str.length) {
    parts.push(str.substring(lastIndex));
  }

  return parts.length > 0 ? parts : str;
}

function parseTableRow(line) {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function isTableSeparator(line) {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return false;
  const cells = parseTableRow(trimmed);
  return cells.length > 0 && cells.every((cell) => /^:?-{2,}:?$/.test(cell));
}

function renderTableBlock(headerLine, separatorLine, bodyLines, key) {
  const headers = parseTableRow(headerLine);
  const alignments = parseTableRow(separatorLine).map((cell) => {
    if (cell.startsWith(':') && cell.endsWith(':')) return 'center';
    if (cell.endsWith(':')) return 'right';
    return 'left';
  });

  return (
    <div key={key} className="md-table-wrap">
      <table className="md-table">
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i} style={{ textAlign: alignments[i] || 'left' }}>
                {renderInline(h)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {bodyLines.map((rowLine, rIdx) => {
            const cells = parseTableRow(rowLine);
            return (
              <tr key={rIdx}>
                {headers.map((_, cIdx) => (
                  <td key={cIdx} style={{ textAlign: alignments[cIdx] || 'left' }}>
                    {renderInline(cells[cIdx] ?? '')}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function FormattedText({ text }) {
  if (!text) return null;

  const segments = [];
  const fenceRegex = /```([\w-]*)\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = fenceRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', content: text.slice(lastIndex, match.index) });
    }
    segments.push({
      type: 'code',
      language: match[1] || 'java',
      content: match[2].replace(/\n$/, ''),
    });
    lastIndex = fenceRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', content: text.slice(lastIndex) });
  }

  return (
    <div className="md-body">
      {segments.map((seg, segIdx) => {
        if (seg.type === 'code') {
          return <CodeBlock key={segIdx} language={seg.language} code={seg.content} />;
        }

        const lines = seg.content.split('\n');
        const elements = [];
        let i = 0;

        while (i < lines.length) {
          const line = lines[i];
          const trimmed = line.trim();
          const key = `${segIdx}-${i}`;

          if (!trimmed) {
            i++;
            continue;
          }

          // Detect Markdown table (header row + separator row)
          if (
            trimmed.includes('|') &&
            i + 1 < lines.length &&
            isTableSeparator(lines[i + 1])
          ) {
            const headerLine = trimmed;
            const separatorLine = lines[i + 1].trim();
            const bodyLines = [];
            i += 2;
            while (i < lines.length) {
              const rowTrimmed = lines[i].trim();
              if (!rowTrimmed || !rowTrimmed.includes('|')) break;
              bodyLines.push(rowTrimmed);
              i++;
            }
            elements.push(renderTableBlock(headerLine, separatorLine, bodyLines, key));
            continue;
          }

          if (/^#{1,3}\s+/.test(trimmed)) {
            elements.push(
              <div key={key} className="md-heading">
                {renderInline(trimmed.replace(/^#{1,3}\s+/, ''))}
              </div>
            );
            i++;
            continue;
          }

          if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
            elements.push(
              <div key={key} className="md-list-row">
                <span className="md-bullet">•</span>
                <div>{renderInline(trimmed.substring(2))}</div>
              </div>
            );
            i++;
            continue;
          }

          const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
          if (numMatch) {
            elements.push(
              <div key={key} className="md-list-row">
                <span className="md-num">{numMatch[1]}.</span>
                <div>{renderInline(numMatch[2])}</div>
              </div>
            );
            i++;
            continue;
          }

          elements.push(<div key={key}>{renderInline(line)}</div>);
          i++;
        }

        return elements;
      })}
    </div>
  );
}

function getInitials(name, email) {
  const source = (name || email || 'U').trim();
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export default function ChatInterface({ user, onLogout, theme, onToggleTheme }) {
  const [messages, setMessages] = useState([]);
  const [recentPrompts, setRecentPrompts] = useState([]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openTopic, setOpenTopic] = useState('core-java');
  const [copiedId, setCopiedId] = useState(null);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 150)}px`;
  }, [inputQuestion]);

  const handleToggleSidebar = () => {
    if (window.innerWidth <= 820) {
      setMobileOpen((prev) => !prev);
    } else {
      setSidebarOpen((prev) => !prev);
    }
  };

  const handleCopyMessage = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // clipboard unavailable
    }
  };

  const handleSendMessage = async (customText) => {
    const raw = typeof customText === 'string' ? customText : inputQuestion;
    const trimmed = raw.trim();
    if (!trimmed || loading) return;

    setMobileOpen(false);
    setInputQuestion('');

    const timestamp = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: trimmed,
      timestamp,
    };

    setMessages((prev) => [...prev, userMsg]);
    setRecentPrompts((prev) => [trimmed, ...prev.filter((p) => p !== trimmed)].slice(0, 6));

    // When offline, answer immediately from the bundled local knowledge base
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: getOfflineAnswer(trimmed),
          timestamp: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
          source: 'Local KB',
        },
      ]);
      textareaRef.current?.focus();
      return;
    }

    setLoading(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question: trimmed }),
        signal: controller.signal,
      });

      if (!response.ok) throw new Error('Server error');

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: data.answer || getOfflineAnswer(trimmed),
          timestamp: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
    } catch {
      // Network dropped, no real internet, or backend unreachable: serve from local KB
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: getOfflineAnswer(trimmed),
          timestamp: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
          source: 'Local KB',
        },
      ]);
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
      textareaRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setInputQuestion('');
    setMobileOpen(false);
    textareaRef.current?.focus();
  };

  const initials = getInitials(user?.name, user?.email);
  const canSend = inputQuestion.trim().length > 0 && !loading;

  return (
    <div className="studio">
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`sidebar ${!sidebarOpen ? 'is-collapsed' : ''} ${
          mobileOpen ? 'is-mobile-open' : ''
        }`}
      >
        <div className="sidebar-inner">
          <div className="sidebar-header">
            <div className="sidebar-brand">
              <div className="brand-mark brand-mark--sm">
                <Coffee size={18} />
              </div>
              <div>
                <div className="sidebar-brand-name">
                  JavaForge <span>AI</span>
                </div>
                <div className="sidebar-brand-tag">Advanced Java Studio</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="icon-btn sidebar-close-btn"
              title="Close menu"
              aria-label="Close sidebar"
            >
              <X size={17} />
            </button>
          </div>

          <button type="button" onClick={handleNewChat} className="new-chat-btn">
            <Plus size={16} />
            <span>New Conversation</span>
          </button>

          <div className="sidebar-scroll">
            <div>
              <div className="sidebar-section-label">
                <BookOpen size={12} />
                <span>Topic Explorer</span>
              </div>
              <div className="topic-list">
                {TOPIC_MODULES.map((topic) => {
                  const Icon = topic.icon;
                  const isOpen = openTopic === topic.id;
                  return (
                    <div key={topic.id} className="topic-group">
                      <button
                        type="button"
                        onClick={() => setOpenTopic(isOpen ? '' : topic.id)}
                        className={`topic-trigger ${isOpen ? 'is-open' : ''}`}
                      >
                        <span className="topic-trigger-left">
                          <span className="topic-dot">
                            <Icon size={14} />
                          </span>
                          <span>{topic.title}</span>
                        </span>
                        <ChevronRight
                          size={15}
                          className={`topic-chevron ${isOpen ? 'is-open' : ''}`}
                        />
                      </button>

                      {isOpen && (
                        <div className="topic-questions">
                          {topic.questions.map((q) => (
                            <button
                              key={q}
                              type="button"
                              disabled={loading}
                              onClick={() => handleSendMessage(q)}
                              className="topic-q-btn"
                            >
                              {q}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {recentPrompts.length > 0 && (
              <div>
                <div className="sidebar-section-label">
                  <MessageSquare size={12} />
                  <span>Recent Questions</span>
                </div>
                <div className="history-list">
                  {recentPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={loading}
                      onClick={() => handleSendMessage(prompt)}
                      className="history-item"
                      title={prompt}
                    >
                      <MessageSquare size={13} style={{ flexShrink: 0, opacity: 0.65 }} />
                      <span>{prompt}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="sidebar-footer">
            <div className="user-card">
              <div className="user-avatar">{initials}</div>
              <div className="user-meta">
                <div className="user-name">{user?.name || 'Developer'}</div>
                <div className="user-email">{user?.email || 'learner@javaforge.ai'}</div>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="logout-icon-btn"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="workspace">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              onClick={handleToggleSidebar}
              className="icon-btn"
              title="Toggle sidebar"
              aria-label="Toggle sidebar"
            >
              <PanelLeft size={17} />
            </button>
            <div className="topbar-title-group">
              <span className="topbar-title">Java AI Assistant</span>
              <span className={`status-pill ${!isOnline ? 'status-pill--offline' : ''}`}>
                <span className="status-dot" />
                <span className="status-label">
                  {isOnline ? 'Online · KB + Gemini' : 'Offline · Local KB'}
                </span>
              </span>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              onClick={onToggleTheme}
              className="icon-btn"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle color theme"
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleNewChat}
                className="pill-btn pill-btn--danger"
                title="Clear conversation"
              >
                <RotateCcw size={14} />
                <span className="pill-label">Clear</span>
              </button>
            )}
          </div>
        </header>

        {/* Messages / Welcome Area */}
        <div className="chat-scroll">
          <div className="chat-column">
            {messages.length === 0 ? (
              <section className="welcome-stage">
                <div className="brand-mark brand-mark--lg">
                  <Coffee size={28} />
                </div>
                <div className="welcome-badge">
                  <Sparkles size={13} />
                  <span>Advanced Java Knowledge Studio</span>
                </div>
                <h1 className="welcome-title">
                  What do you want to master in <span>Java</span> today?
                </h1>
                <p className="welcome-sub">
                  Core Java, OOP, Collections, Threads, SQL, Hibernate, JPA &amp; Spring Boot.
                </p>

                <div className="bento-grid">
                  {STARTER_CARDS.map((card) => {
                    const Icon = card.icon;
                    return (
                      <button
                        key={card.question}
                        type="button"
                        disabled={loading}
                        onClick={() => handleSendMessage(card.question)}
                        className="bento-card"
                      >
                        <div className="bento-icon-row">
                          <span className="bento-icon">
                            <Icon size={17} />
                          </span>
                          <span className="bento-category">{card.category}</span>
                        </div>
                        <div className="bento-question">{card.question}</div>
                        <ArrowUpRight size={15} className="bento-arrow" />
                      </button>
                    );
                  })}
                </div>
              </section>
            ) : (
              <div className="messages-list">
                {messages.map((msg) => {
                  const isUser = msg.sender === 'user';
                  const isCopied = copiedId === msg.id;

                  return (
                    <div
                      key={msg.id}
                      className={`msg-row ${isUser ? 'msg-row--user' : 'msg-row--bot'}`}
                    >
                      {!isUser && (
                        <div className="msg-avatar msg-avatar--bot">
                          <Coffee size={17} />
                        </div>
                      )}

                      <div className="msg-content">
                        <div className="msg-sender-label">
                          <span>{isUser ? user?.name || 'You' : 'JavaForge AI'}</span>
                        </div>
                        <div
                          className={`msg-bubble ${
                            isUser ? 'msg-bubble--user' : 'msg-bubble--bot'
                          } ${msg.isError ? 'msg-bubble--error' : ''}`}
                        >
                          {isUser ? msg.text : <FormattedText text={msg.text} />}
                        </div>
                        <div className="msg-meta">
                          <span>{msg.timestamp}</span>
                          {msg.source && <span className="source-tag">{msg.source}</span>}
                          {!isUser && !msg.isError && (
                            <button
                              type="button"
                              onClick={() => handleCopyMessage(msg.id, msg.text)}
                              className={`msg-copy-btn ${isCopied ? 'is-copied' : ''}`}
                            >
                              {isCopied ? <Check size={12} /> : <Copy size={12} />}
                              <span>{isCopied ? 'Copied' : 'Copy'}</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {isUser && <div className="msg-avatar msg-avatar--user">{initials}</div>}
                    </div>
                  );
                })}

                {loading && (
                  <div className="msg-row msg-row--bot">
                    <div className="msg-avatar msg-avatar--bot">
                      <Coffee size={17} />
                    </div>
                    <div className="thinking-card">
                      <div className="thinking-dots" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </div>
                      <span>Searching Advanced Java knowledge base...</span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* Floating Composer */}
        <footer className="composer-area">
          <div className="composer-inner">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="composer-box"
            >
              <textarea
                ref={textareaRef}
                rows={1}
                value={inputQuestion}
                onChange={(e) => setInputQuestion(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask a Java or Spring question..."
                disabled={loading}
                className="composer-textarea"
                aria-label="Message input"
              />
              <button
                type="submit"
                disabled={!canSend}
                className={`send-btn ${canSend ? 'is-ready' : ''}`}
                title="Send message"
                aria-label="Send message"
              >
                <Send size={17} />
              </button>
            </form>
            <div className="composer-hint">
              Press <kbd>Enter</kbd> to send · <kbd>Shift</kbd> + <kbd>Enter</kbd> for a new line
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
