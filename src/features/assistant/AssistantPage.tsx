import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Bot,
  Send,
  Sparkles,
  RotateCcw,
  Mic,
  Volume2,
  VolumeX,
  Radio,
  ShieldCheck,
  FileText,
  CreditCard,
  FolderOpen,
  Users,
  Headphones,
  HelpCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ChatMessageBubble } from '@/components/chat/ChatMessageBubble'
import { AIAvatarVisualizer } from '@/components/chat/AIAvatarVisualizer'
import { useToast, useLanguage, useSpeechRecognition } from '@/hooks'
import { assistantService } from '@/services/assistant.service'
import { SUPPORTED_LANGUAGES, CIVIC_ASSISTANT_CONTENT } from '@/constants/languages'
import { ROUTES } from '@/constants/routes'
import { cn } from '@/lib/utils'
import type { AssistantMessage, SupportedLanguage } from '@/types'

const QUICK_PROMPT_SHORTCUTS = [
  {
    id: 'permissions',
    label: 'Pending Permissions',
    query: 'Show my pending data permissions',
    icon: ShieldCheck,
  },
  {
    id: 'applications',
    label: 'Track Applications',
    query: 'Track my applications',
    icon: FileText,
  },
  {
    id: 'documents',
    label: 'My Documents',
    query: 'What documents do I have?',
    icon: FolderOpen,
  },
  {
    id: 'civiqid',
    label: 'My CiviqID',
    query: 'Show my CiviqID details',
    icon: ShieldCheck,
  },
  {
    id: 'family',
    label: 'Family Hub',
    query: 'Show my family members',
    icon: Users,
  },
  {
    id: 'payments',
    label: 'Pending Bills',
    query: 'Check my pending bills and payments',
    icon: CreditCard,
  },
  {
    id: 'aadhaar',
    label: 'Aadhaar Update',
    query: 'How to update Aadhaar mobile number?',
    icon: HelpCircle,
  },
  {
    id: 'officer',
    label: 'Talk to Officer',
    query: 'Connect me to a human support officer',
    icon: Headphones,
  },
]

export function AssistantPage() {
  const { language, setLanguage } = useLanguage()
  const [messages, setMessages] = useState<AssistantMessage[]>([])
  const [inputText, setInputText] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [autoSpeak, setAutoSpeak] = useState<boolean>(
    () => localStorage.getItem('civiqone_auto_speak_v1') === 'true'
  )

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const initialQueryHandledRef = useRef<string | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const toast = useToast()
  const navigate = useNavigate()

  const {
    isListening,
    transcript,
    hasSupport: hasVoiceSupport,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition({ language })

  useEffect(() => {
    if (transcript) {
      setInputText(transcript)
    }
  }, [transcript])

  useEffect(() => {
    let active = true
    setIsLoading(true)
    assistantService
      .getMessages(language)
      .then((history) => {
        if (!active) return
        setMessages(history)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [language])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const speakResponse = (text: string) => {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const cleanText = text.replace(/[*#_`📌📋💰⏱️🚀⚠️💡🆔🌾⚖️📜⏳👶💍🏥🗳️📲✈️🏛️📥🔍🚨💼🛡️🪪⚡👨‍👩‍👧📊📁💳👋🙏]/g, '')
    const utterance = new SpeechSynthesisUtterance(cleanText)
    const langMap: Record<SupportedLanguage, string> = {
      en: 'en-IN',
      hi: 'hi-IN',
      te: 'te-IN',
      ta: 'ta-IN',
      kn: 'kn-IN',
      ml: 'ml-IN',
      bn: 'bn-IN',
      mr: 'mr-IN',
      gu: 'gu-IN',
    }
    utterance.lang = langMap[language] || 'en-IN'
    utterance.rate = 0.98
    window.speechSynthesis.speak(utterance)
  }

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? inputText).trim()
    if (!text || isTyping) return

    if (isListening) {
      stopListening()
      resetTranscript()
    }

    const userMsg: AssistantMessage = {
      id: `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      sender: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      language,
    }

    setMessages((prev) => [...prev, userMsg])
    if (!textToSend) setInputText('')
    setIsTyping(true)

    try {
      const assistantResponse = await assistantService.sendMessage(text, language)
      setMessages((prev) => [...prev, assistantResponse])
      if (autoSpeak) {
        speakResponse(assistantResponse.content)
      }
    } catch {
      toast.error('Assistant Error', 'Could not process your question. Please try again.')
    } finally {
      setIsTyping(false)
    }
  }

  // Handle optional ?q= deep-link prompt from the Dashboard
  useEffect(() => {
    const q = searchParams.get('q')
    if (!isLoading && q && initialQueryHandledRef.current !== q) {
      initialQueryHandledRef.current = q
      setSearchParams({}, { replace: true })
      handleSendMessage(q)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, searchParams])

  const handleClearChat = async () => {
    window.speechSynthesis?.cancel()
    await assistantService.clearHistory(language)
    const fresh = await assistantService.getMessages(language)
    setMessages(fresh)
    toast.info('Chat Cleared', 'Started a fresh conversation.')
  }

  const toggleVoiceNarration = () => {
    const next = !autoSpeak
    setAutoSpeak(next)
    localStorage.setItem('civiqone_auto_speak_v1', String(next))
    if (!next) {
      window.speechSynthesis?.cancel()
    }
    toast.info(next ? 'Voice Read-Aloud On' : 'Voice Read-Aloud Off')
  }

  const currentLangObj =
    SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0]
  const currentPreset = CIVIC_ASSISTANT_CONTENT[language] || CIVIC_ASSISTANT_CONTENT.en

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-4 h-[calc(100vh-7.5rem)] min-h-[560px]">
      {/* Clean Header Bar */}
      <div className="bg-card border border-border rounded-2xl p-4 sm:px-5 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
            <Bot className="w-6 h-6 text-primary" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg sm:text-xl font-display font-bold text-foreground tracking-tight">
                CiviqOne AI Assistant
              </h1>
              <Badge variant="verified" size="sm">
                Live Account Aware
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 truncate">
              Ask in plain words to check permissions, track applications, view documents, or get help with government services.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <select
            aria-label="Select AI Language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
            className="h-9 rounded-xl border border-border bg-muted/40 px-3 text-xs font-semibold text-foreground outline-none focus:ring-2 focus:ring-primary/30 cursor-pointer"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.nativeName} ({lang.name})
              </option>
            ))}
          </select>

          <Button
            variant={autoSpeak ? 'primary' : 'outline'}
            size="sm"
            onClick={toggleVoiceNarration}
            className="h-9 px-3 rounded-xl gap-1.5 text-xs"
            title={autoSpeak ? 'Turn off read aloud' : 'Read answers aloud'}
          >
            {autoSpeak ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{autoSpeak ? 'Voice On' : 'Voice Off'}</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleClearChat}
            className="h-9 px-3 rounded-xl gap-1.5 text-xs"
            title="Start a new chat"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">New Chat</span>
          </Button>
        </div>
      </div>

      {/* Main Chat Container */}
      <div className="flex-1 min-h-0 bg-card border border-border rounded-2xl shadow-subtle flex flex-col overflow-hidden">
        {/* Quick Prompts Strip (Single Clean Row) */}
        <div className="px-4 py-2.5 border-b border-border/70 bg-muted/20 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          <span className="text-[11px] font-semibold text-muted-foreground shrink-0 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-primary" /> Quick Ask:
          </span>
          {QUICK_PROMPT_SHORTCUTS.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                disabled={isTyping}
                onClick={() => handleSendMessage(item.query)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 rounded-xl border border-border bg-card hover:bg-primary/10 hover:border-primary/40 hover:text-primary text-xs font-medium text-foreground transition-colors cursor-pointer shrink-0 disabled:opacity-50"
              >
                <Icon className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 overscroll-contain bg-gradient-to-b from-background/40 to-card">
          {isLoading ? (
            <div className="h-full flex flex-col items-center justify-center text-sm text-muted-foreground gap-2">
              <AIAvatarVisualizer state="thinking" size="sm" />
              <span>Loading your assistant...</span>
            </div>
          ) : (
            messages.map((msg) => (
              <ChatMessageBubble
                key={msg.id}
                message={msg}
                currentLanguage={language}
                onCardAction={(action, payload) => {
                  if (action === 'auto_file_grievance' && payload) {
                    sessionStorage.setItem('civiqone_prefill_grievance', JSON.stringify(payload))
                    navigate(ROUTES.APP.SUPPORT + '?tab=lodge')
                  }
                  if (action === 'connect_officer') {
                    navigate(ROUTES.APP.SUPPORT + '?tab=live')
                  }
                  if (action === 'navigate' && typeof payload === 'string') {
                    navigate(payload)
                  }
                }}
              />
            ))
          )}

          {isTyping && (
            <div className="flex gap-2.5 mr-auto items-center">
              <AIAvatarVisualizer state="thinking" size="sm" />
              <div className="px-3.5 py-2.5 rounded-2xl bg-muted/50 border border-border text-xs text-muted-foreground flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:0.15s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:0.3s]" />
                <span className="font-medium ml-0.5">Checking your account & service guides...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Active Voice Input Indicator */}
        {isListening && (
          <div className="px-4 py-2 bg-rose-500/10 border-t border-rose-500/20 flex items-center justify-between text-xs text-rose-600 dark:text-rose-400 shrink-0">
            <div className="flex items-center gap-2 font-semibold">
              <Radio className="w-4 h-4 animate-spin" />
              <span>Listening in {currentLangObj.nativeName}... Speak now</span>
            </div>
            <button
              type="button"
              onClick={stopListening}
              className="px-2.5 py-1 rounded-lg bg-rose-500/20 font-bold cursor-pointer"
            >
              Done
            </button>
          </div>
        )}

        {/* Regional Language Suggested Prompts + Input Composer */}
        <div className="border-t border-border bg-card p-3 sm:p-4 space-y-2.5 shrink-0">
          {currentPreset.suggestions.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <span className="text-[11px] font-medium text-muted-foreground shrink-0">
                Suggested ({currentLangObj.nativeName}):
              </span>
              {currentPreset.suggestions.slice(0, 4).map((sug, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isTyping}
                  onClick={() => handleSendMessage(sug.text)}
                  className={cn(
                    'whitespace-nowrap px-2.5 py-1 rounded-lg border border-border/80 bg-muted/30 hover:bg-muted text-xs text-foreground transition-colors cursor-pointer shrink-0 disabled:opacity-50'
                  )}
                >
                  {sug.text}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSendMessage()
            }}
            className="flex items-center gap-2 bg-muted/40 border border-input rounded-2xl p-1.5 pl-3 focus-within:ring-2 focus-within:ring-primary/30 transition-all"
          >
            {hasVoiceSupport && (
              <button
                type="button"
                onClick={isListening ? stopListening : startListening}
                className={cn(
                  'w-9 h-9 rounded-xl flex items-center justify-center transition-all shrink-0 cursor-pointer',
                  isListening
                    ? 'bg-rose-500 text-white shadow-sm animate-pulse'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
                title={isListening ? 'Stop voice input' : `Speak in ${currentLangObj.nativeName}`}
              >
                <Mic className="w-4 h-4" />
              </button>
            )}

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Ask anything about your ID, permissions, documents, or applications in ${currentLangObj.nativeName}...`}
              className="flex-1 bg-transparent py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none min-w-0"
            />

            <Button
              type="submit"
              size="sm"
              disabled={!inputText.trim() || isTyping}
              className="h-9 px-4 rounded-xl text-xs sm:text-sm font-semibold gap-1.5 shrink-0"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
