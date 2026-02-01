import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, History, MoreHorizontal, ArrowUp, Loader2, Check, Circle } from 'lucide-react';
type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: React.ReactNode;
  timestamp: Date;
  status?: 'sending' | 'sent' | 'delivered';
};
type ThinkingStep = {
  id: string;
  label: string;
  status: 'pending' | 'active' | 'completed';
};
type ConversationStep = 'welcome' | 'overview' | 'marketing' | 'events' | 'policy' | 'completed';
export interface ChatAssistantProps {
  onUpdateView?: (view: 'dashboard' | 'financeAnalysis') => void;
}
export const ChatAssistant: React.FC<ChatAssistantProps> = ({
  onUpdateView
}) => {
  const [messages, setMessages] = useState<Message[]>([{
    id: '1',
    role: 'assistant',
    content: <div className="space-y-3">
          <p>Hi Sarah! How can I help today? If you'd like, I can begin with a high-level overview of the current company spend as always.</p>
          <button onClick={() => handleQuickReply("Yes, show me")} className="mt-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors active:scale-95">
            Yes, show me
          </button>
        </div>,
    timestamp: new Date()
  }]);
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [thinkingSteps, setThinkingSteps] = useState<ThinkingStep[]>([]);
  const [conversationStep, setConversationStep] = useState<ConversationStep>('welcome');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth'
    });
  };
  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);
  const handleQuickReply = (message: string) => {
    if (isThinking) return;
    const newMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date(),
      status: 'sending'
    };
    setMessages(prev => [...prev, newMessage]);

    // Update message status
    setTimeout(() => {
      setMessages(prev => prev.map(msg => msg.id === newMessage.id ? {
        ...msg,
        status: 'sent'
      } : msg));
    }, 300);

    // Start AI thinking process
    setTimeout(() => {
      simulateThinkingProcess(message);
    }, 500);
  };

  // Helper function to check if user is consenting to see overview
  const isConsentToOverview = (query: string): boolean => {
    const lowerQuery = query.toLowerCase().trim();
    return lowerQuery === 'yes' || lowerQuery === 'yes, show me' || lowerQuery === 'show me' || lowerQuery.includes('overview') || lowerQuery.includes('high-level') || lowerQuery.includes('summary');
  };

  // Helper function to check if user is asking about Marketing overspend
  const isMarketingQuery = (query: string): boolean => {
    const lowerQuery = query.toLowerCase().trim();
    return lowerQuery === 'yes' || lowerQuery === 'yes, show me why' || lowerQuery === 'show me why' || lowerQuery.includes('why') && (lowerQuery.includes('marketing') || lowerQuery.includes('over budget')) || lowerQuery.includes('marketing');
  };

  // Helper function to check if user wants to drill down into Events
  const isEventsDrillDown = (query: string): boolean => {
    const lowerQuery = query.toLowerCase();
    return lowerQuery.includes('drill') || lowerQuery.includes('events') || lowerQuery.includes('yes') || lowerQuery.includes('breakdown');
  };

  // Helper function to detect if user is jumping ahead
  const isJumpingAhead = (query: string): boolean => {
    const lowerQuery = query.toLowerCase();

    // Check for approval questions before reviewing transactions
    if (conversationStep !== 'policy' && conversationStep !== 'completed') {
      if (lowerQuery.includes('who approved') || lowerQuery.includes('approval') || lowerQuery.includes('who authorized')) {
        return true;
      }
    }

    // Check for different departments
    if (lowerQuery.includes('engineering') || lowerQuery.includes('operations') || lowerQuery.includes('sales') || lowerQuery.includes('hr')) {
      return true;
    }

    // Check for different months
    if (lowerQuery.includes('september') || lowerQuery.includes('november') || lowerQuery.includes('last month') || lowerQuery.includes('next month')) {
      return true;
    }
    return false;
  };

  // Helper function to detect if user is asking unrelated questions
  const isUnrelatedQuestion = (query: string): boolean => {
    const lowerQuery = query.toLowerCase();
    const unrelatedKeywords = ['weather', 'recipe', 'joke', 'game', 'movie', 'music', 'sport', 'news', 'celebrity', 'travel', 'restaurant'];
    return unrelatedKeywords.some(keyword => lowerQuery.includes(keyword));
  };
  const simulateAIResponse = (userMessage: string): React.ReactNode => {
    const lowerMessage = userMessage.toLowerCase();

    // Handle unrelated questions
    if (isUnrelatedQuestion(userMessage)) {
      return "I'm here to help with spend analysis and policy reviews. Let's stay focused on your company's financial data. " + getRedirectPrompt();
    }

    // Handle jumping ahead
    if (isJumpingAhead(userMessage)) {
      return getJumpAheadRedirect();
    }

    // Step 1: Welcome → Overview
    if (conversationStep === 'welcome' && isConsentToOverview(userMessage)) {
      setConversationStep('overview');
      return <div className="space-y-3">
          <p>Here's your executive summary for October:</p>
          <div className="bg-zinc-900/60 border border-zinc-800/50 rounded-lg p-3 text-sm space-y-2">
            <p>• Total spend: <span className="text-white font-semibold">$1.2M</span> (on track with annual budget)</p>
            <p>• <span className="text-rose-400 font-semibold">Marketing is $47K over budget</span> (+12%) at $438K</p>
            <p>• Operations and Engineering within normal range</p>
          </div>
          <p className="text-zinc-400 text-sm mt-3">Marketing spend stands out as an area of concern. Would you like to explore why Marketing is over budget?</p>
          <button onClick={() => handleQuickReply("Yes, show me why")} className="mt-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors active:scale-95">
            Yes, show me why
          </button>
        </div>;
    }

    // Step 2: Overview → Marketing Overspend
    if (conversationStep === 'overview' && isMarketingQuery(userMessage)) {
      setConversationStep('marketing');

      // Update view to show Finance Analysis
      onUpdateView?.('financeAnalysis');

      // Schedule the Events drill-down prompt to appear after a delay
      setTimeout(() => {
        const eventsPrompt: Message = {
          id: (Date.now() + 50).toString(),
          role: 'assistant',
          content: <div className="space-y-3">
              <p>Events is the key driver. Would you like to drill down into Events?</p>
              <button onClick={() => handleQuickReply("Yes, drill down into Events")} className="mt-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors active:scale-95">
                Yes, drill down into Events
              </button>
            </div>,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, eventsPrompt]);
      }, 1200);
      return <div className="space-y-3">
          <p>Marketing spent $438K in October, which is $47K over budget (+12%). Here's what's driving the overspend.</p>
          <div className="bg-zinc-900/60 border border-zinc-800/50 rounded-lg p-3 text-sm space-y-2">
            <p>• Events: <span className="text-rose-400 font-semibold">$184K</span> (largest contributor)</p>
            <p>• Digital Campaigns: $142K</p>
            <p>• Content Production: $112K</p>
          </div>
        </div>;
    }

    // Step 3: Marketing → Events Drill-down
    if (conversationStep === 'marketing' && isEventsDrillDown(userMessage)) {
      setConversationStep('events');

      // Schedule policy issues message to appear after a delay
      setTimeout(() => {
        const policyMessage: Message = {
          id: (Date.now() + 100).toString(),
          role: 'assistant',
          content: <div className="space-y-3">
              <p className="font-semibold text-white">I found 2 potential policy issues:</p>
              <div className="bg-rose-950/20 border border-rose-900/40 rounded-lg p-3 text-sm space-y-2.5">
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 flex-shrink-0" />
                  <p>The Dreamforce dinner was <span className="text-rose-400 font-semibold">$175 per person</span> (17% over policy).</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 flex-shrink-0" />
                  <p>The hotel booking was made directly instead of through the travel portal.</p>
                </div>
              </div>
            </div>,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, policyMessage]);
        setConversationStep('policy');
      }, 1500);
      return <div className="space-y-3">
          <p className="font-semibold text-white">Here's the Events breakdown for October.</p>
          <p>You had <span className="text-white font-semibold">14 transactions</span> totaling <span className="text-white font-semibold">$184K</span> across 2 major conferences and 3 smaller team events.</p>
          <div className="bg-zinc-900/60 border border-zinc-800/50 rounded-lg p-3 text-sm space-y-2">
            <p>• Dreamforce Conference: <span className="text-white font-semibold">$92K</span></p>
            <p>• Web Summit: $58K</p>
            <p>• Q3 Team Events: $34K</p>
          </div>
        </div>;
    }

    // Redirect if user is not following the flow
    if (conversationStep === 'overview' && !isMarketingQuery(userMessage)) {
      return "That's a good question. Before we get there, it would help to review the Marketing spend that's significantly over budget. Would you like to explore why Marketing is over budget?";
    }
    if (conversationStep === 'marketing' && !isEventsDrillDown(userMessage)) {
      return "That's a good question. Before we get there, it would help to review the Events transactions driving the overspend.";
    }

    // Handle policy/completed state
    if (conversationStep === 'policy' || conversationStep === 'completed') {
      if (lowerMessage.includes('report') || lowerMessage.includes('audit')) {
        setConversationStep('completed');
        return "I can generate a detailed audit report highlighting these policy violations, including transaction details, policy thresholds, and recommended actions. Would you like me to prepare that for you?";
      }
      return "I can help you with additional spend analysis, policy reviews, or generate reports. What would you like to explore next?";
    }

    // Default redirect for welcome state
    if (conversationStep === 'welcome') {
      return "Let me help you with spend analysis. Would you like a high-level overview of the current company spend?";
    }
    return "I'm here to help with spend analysis and policy reviews. How can I assist you?";
  };
  const getJumpAheadRedirect = (): string => {
    if (conversationStep === 'welcome' || conversationStep === 'overview') {
      return "That's a good question. Before we get there, it would help to review the overall spend situation. Would you like me to provide a high-level summary?";
    } else if (conversationStep === 'marketing') {
      return "That's a good question. Before we get there, it would help to review the Events transactions driving the overspend.";
    } else if (conversationStep === 'events') {
      return "Let me help with that. First, let's look at the transaction details and any policy issues I've detected.";
    }
    return "Let's stay focused on reviewing the spend data step by step.";
  };
  const getRedirectPrompt = (): string => {
    if (conversationStep === 'welcome') {
      return "Would you like to start with a high-level overview of company spend?";
    } else if (conversationStep === 'overview') {
      return "Shall we explore the Marketing overspend?";
    } else if (conversationStep === 'marketing') {
      return "Shall we drill down into Events?";
    }
    return "How else can I help with spend analysis?";
  };
  const simulateThinkingProcess = (query: string) => {
    const steps: ThinkingStep[] = [{
      id: '1',
      label: 'Analyzing query',
      status: 'pending'
    }, {
      id: '2',
      label: 'Querying spend database',
      status: 'pending'
    }, {
      id: '3',
      label: 'Identifying patterns',
      status: 'pending'
    }, {
      id: '4',
      label: 'Preparing response',
      status: 'pending'
    }];
    setThinkingSteps(steps);
    setIsThinking(true);

    // Simulate step-by-step progress
    steps.forEach((step, index) => {
      setTimeout(() => {
        setThinkingSteps(prev => prev.map((s, i) => {
          if (i < index) return {
            ...s,
            status: 'completed'
          };
          if (i === index) return {
            ...s,
            status: 'active'
          };
          return s;
        }));
      }, index * 600);
    });

    // Complete thinking and show response
    setTimeout(() => {
      setThinkingSteps(prev => prev.map(s => ({
        ...s,
        status: 'completed'
      })));
      setTimeout(() => {
        setIsThinking(false);
        const aiResponse: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: simulateAIResponse(query),
          timestamp: new Date()
        };
        setMessages(prev => [...prev, aiResponse]);
      }, 300);
    }, steps.length * 600 + 500);
  };
  const handleSendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || isThinking) return;
    const newMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
      status: 'sending'
    };
    const query = inputValue;
    setMessages(prev => [...prev, newMessage]);
    setInputValue('');

    // Update message status
    setTimeout(() => {
      setMessages(prev => prev.map(msg => msg.id === newMessage.id ? {
        ...msg,
        status: 'sent'
      } : msg));
    }, 300);

    // Start AI thinking process
    setTimeout(() => {
      simulateThinkingProcess(query);
    }, 500);
  };
  return <div className="w-full h-full flex flex-col bg-[#1c1c1e]">
      {/* Chat Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-zinc-800/40 bg-[#1c1c1e] flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600 flex items-center justify-center shadow-lg">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Spend Assistant</h3>
            <p className="text-xs text-zinc-500">Finance Intelligence</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button className="p-2 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50 rounded-lg transition-colors">
            <History className="w-4 h-4" />
          </button>
          <button className="p-2 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50 rounded-lg transition-colors">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
        {messages.map(msg => <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            {/* Avatar */}
            <div className="flex-shrink-0 mt-1">
              {msg.role === 'assistant' ? <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-md">
                  <Sparkles className="w-4 h-4 text-white" />
                </div> : <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center shadow-md">
                  <span className="text-xs font-bold text-white">S</span>
                </div>}
            </div>

            {/* Content */}
            <div className={`flex flex-col max-w-[75%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`
                  text-[13px] leading-relaxed
                  ${msg.role === 'user' ? 'bg-indigo-600 text-white px-4 py-2.5 rounded-2xl rounded-tr-md shadow-lg' : 'text-zinc-300 bg-transparent'}
                `}>
                {msg.content}
              </div>
              {msg.role === 'user' && msg.status && <div className="flex items-center gap-1 mt-1 text-[10px] text-zinc-600">
                  {msg.status === 'sending' && <Circle className="w-2 h-2 animate-pulse" />}
                  {msg.status === 'sent' && <Check className="w-3 h-3" />}
                  <span>
                    {msg.timestamp.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
              })}
                  </span>
                </div>}
            </div>
          </div>)}

        {/* Thinking Indicator */}
        {isThinking && <div className="flex gap-3">
            <div className="flex-shrink-0 mt-1">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-md">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="flex-1 space-y-3 bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-zinc-400 text-sm font-medium">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing</span>
              </div>
              <div className="space-y-2.5">
                {thinkingSteps.map(step => <div key={step.id} className="flex items-start gap-2.5">
                    <div className="mt-0.5">
                      {step.status === 'completed' && <div className="w-4 h-4 rounded-full bg-green-500/20 flex items-center justify-center">
                          <Check className="w-3 h-3 text-green-500" />
                        </div>}
                      {step.status === 'active' && <div className="w-4 h-4 rounded-full bg-orange-500/20 flex items-center justify-center">
                          <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                        </div>}
                      {step.status === 'pending' && <div className="w-4 h-4 rounded-full border-2 border-zinc-700" />}
                    </div>
                    <span className={`text-xs ${step.status === 'completed' ? 'text-zinc-500 line-through' : step.status === 'active' ? 'text-zinc-300' : 'text-zinc-600'}`}>
                      {step.label}
                    </span>
                  </div>)}
              </div>
            </div>
          </div>}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-[#1c1c1e] border-t border-zinc-800/40 flex-shrink-0">
        <form onSubmit={handleSendMessage} className="relative">
          <div className="relative flex items-center gap-2 bg-zinc-900/60 border border-zinc-800/60 rounded-xl px-4 py-2.5 focus-within:border-zinc-700 focus-within:bg-zinc-900/80 transition-all">
            <input type="text" value={inputValue} onChange={e => setInputValue(e.target.value)} onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSendMessage();
            }
          }} placeholder="Ask about company spend..." disabled={isThinking} className="flex-1 bg-transparent border-0 focus:ring-0 text-sm text-white placeholder:text-zinc-600 outline-none disabled:opacity-50 disabled:cursor-not-allowed" />
            <button type="submit" disabled={!inputValue.trim() || isThinking} className={`
                p-2 rounded-lg transition-all duration-200 flex items-center justify-center
                ${inputValue.trim() && !isThinking ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 active:scale-95' : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'}
              `}>
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </form>
        <div className="text-[10px] text-center text-zinc-600 mt-3">
          AI assistant for spend analysis and policy review
        </div>
      </div>
    </div>;
};
export default ChatAssistant;