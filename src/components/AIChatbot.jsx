import { useState, useRef, useEffect } from 'react';
import { Sparkles, X, MessageSquare, Send, Loader2, Calendar, MapPin, DollarSign, ChevronRight, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(0); // 0: Start, 1: Destination, 2: Days, 3: Budget, 4: Result
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatData, setChatData] = useState({
    destination: '',
    startDate: '',
    endDate: '',
    budget: '',
    currency: 'USD'
  });
  const [messages, setMessages] = useState([
    { role: 'bot', content: "Welcome to Super Travel. I am your personal concierge. Where would you like to escape to?" }
  ]);
  const [itinerary, setItinerary] = useState(null);
  
  const scrollRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');

    if (step === 0) {
      setChatData(prev => ({ ...prev, destination: currentInput }));
      setMessages(prev => [...prev, { role: 'bot', content: `Exquisite choice. When will you be arriving in ${currentInput}? (YYYY-MM-DD)` }]);
      setStep(1);
    } else if (step === 1) {
      setChatData(prev => ({ ...prev, startDate: currentInput }));
      setMessages(prev => [...prev, { role: 'bot', content: "And your departure date?" }]);
      setStep(2);
    } else if (step === 2) {
      setChatData(prev => ({ ...prev, endDate: currentInput }));
      setMessages(prev => [...prev, { role: 'bot', content: "Understood. What is your target investment (budget) for this journey?" }]);
      setStep(3);
    } else if (step === 3) {
      setChatData(prev => ({ ...prev, budget: currentInput }));
      setLoading(true);
      setMessages(prev => [...prev, { role: 'bot', content: "Initializing luxury curation sequence..." }]);
      
      try {
        const start = new Date(chatData.startDate);
        const end = new Date(currentInput);
        const diffTime = Math.abs(end - start);
        const daysCount = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

        const { data } = await api.post('/ai/chat-itinerary', {
          destination: chatData.destination,
          days: daysCount,
          budget: currentInput,
          currency: chatData.currency,
          messages: [...messages, userMessage]
        });
        
        setItinerary(data);
        setMessages(prev => [...prev, { role: 'bot', content: `I have curated a ${daysCount}-day masterpiece for ${chatData.destination}. You can review the breakdown below.` }]);
        setStep(4);
      } catch (error) {
        console.error('Chat Error:', error);
        const errorMsg = error.response?.data?.error || error.message;
        const isRateLimit = errorMsg.includes('429') || errorMsg.includes('quota');
        
        setMessages(prev => [...prev, { 
          role: 'bot', 
          content: isRateLimit 
            ? "I apologize, my luxury link is currently at capacity. Please allow me a moment to recalibrate (wait 30s) and try again." 
            : "I encountered an issue while finalizing your itinerary. Shall we attempt to re-sync?" 
        }]);
        // Don't reset step, let user retry or re-type budget
      } finally {
        setLoading(false);
      }
    } else if (step === 4) {
      // Refinement Step
      setLoading(true);
      try {
        const start = new Date(chatData.startDate);
        const end = new Date(chatData.endDate);
        const diffTime = Math.abs(end - start);
        const daysCount = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

        const { data } = await api.post('/ai/chat-itinerary', {
          destination: chatData.destination,
          days: daysCount,
          budget: chatData.budget,
          currency: chatData.currency,
          messages: [...messages, userMessage]
        });
        
        setItinerary(data);
        setMessages(prev => [...prev, { role: 'bot', content: "I have updated the itinerary according to your specifications. Is this more to your liking?" }]);
      } catch (error) {
        setMessages(prev => [...prev, { role: 'bot', content: "I encountered an issue while refining the plan. Please try rephrasing." }]);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleApply = () => {
    // Navigate to CreateTrip with pre-filled state
    navigate('/trips/new', { state: { prefilled: itinerary, ...chatData } });
    setIsOpen(false);
  };

  const resetChat = () => {
    setStep(0);
    setChatData({ destination: '', startDate: '', endDate: '', budget: '', currency: 'USD' });
    setMessages([{ role: 'bot', content: "Welcome back. Where shall we plan your next escape?" }]);
    setItinerary(null);
  };

  return (
    <div className="fixed bottom-8 right-8 z-[1000] font-sans">
      {/* Floating Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all duration-500 hover:scale-110 active:scale-95 ${isOpen ? 'bg-st-charcoal text-st-primary rotate-90' : 'bg-st-accent text-st-charcoal'}`}
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
        {!isOpen && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-ping"></span>}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="absolute bottom-24 right-0 w-[400px] max-h-[600px] bg-white/80 backdrop-blur-3xl rounded-[2.5rem] shadow-[0_32px_128px_rgba(0,0,0,0.15)] border border-white/50 overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-8 duration-500">
          
          {/* Header */}
          <div className="bg-st-charcoal p-8 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-2xl bg-st-accent flex items-center justify-center text-st-charcoal">
                <Sparkles size={18} />
              </div>
              <div>
                <h3 className="text-st-primary font-black uppercase tracking-tighter text-lg leading-tight">AI Concierge</h3>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-st-primary/40 text-[9px] font-black uppercase tracking-widest">Active Line</span>
                </div>
              </div>
            </div>
            <button onClick={resetChat} className="text-st-primary/20 hover:text-st-accent transition-colors">
              <CheckCircle2 size={18} />
            </button>
          </div>

          {/* Messages */}
          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-8 space-y-6 no-scrollbar"
          >
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-5 rounded-[1.5rem] text-sm leading-relaxed ${msg.role === 'user' ? 'bg-st-charcoal text-st-primary rounded-tr-none' : 'bg-st-secondary/50 text-st-charcoal rounded-tl-none font-medium'}`}>
                  {msg.content}
                </div>
              </div>
            ))}
            
            {loading && (
              <div className="flex justify-start">
                <div className="bg-st-secondary/50 p-5 rounded-[1.5rem] rounded-tl-none">
                  <Loader2 className="w-5 h-5 text-st-accent animate-spin" />
                </div>
              </div>
            )}

            {itinerary && (
              <div className="mt-8 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="bg-st-accent/10 border border-st-accent/20 rounded-3xl p-6">
                  <h4 className="text-st-charcoal font-black uppercase tracking-tight mb-4 flex items-center gap-2">
                    <MapPin size={14} className="text-st-accent" /> {itinerary.title}
                  </h4>
                  <div className="space-y-3">
                    {itinerary.itinerary.slice(0, 3).map((day, dIdx) => (
                      <div key={dIdx} className="flex items-center gap-3 text-[10px] font-bold text-st-charcoal/60 uppercase tracking-widest">
                        <span className="text-st-accent">Day {day.day}</span>
                        <ChevronRight size={10} />
                        <span className="truncate">{day.activities[0]?.title}</span>
                      </div>
                    ))}
                    {itinerary.itinerary.length > 3 && (
                      <p className="text-[9px] text-st-charcoal/30 italic">+ {itinerary.itinerary.length - 3} more days curated</p>
                    )}
                  </div>
                  <button 
                    onClick={handleApply}
                    className="w-full mt-6 py-4 bg-st-charcoal text-st-primary rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-st-accent hover:text-st-charcoal transition-all shadow-xl shadow-st-charcoal/10 flex items-center justify-center gap-2"
                  >
                    <Sparkles size={12} /> Claim Itinerary
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-6 border-t border-st-charcoal/5 bg-white">
            <div className="relative">
              <input 
                type={step === 1 || step === 2 ? "date" : "text"} 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder={step === 0 ? "Dubai, Tokyo, Paris..." : step === 1 ? "Arrival Date" : step === 2 ? "Departure Date" : step === 3 ? "Your budget..." : "Suggest refinements..."}
                className="w-full bg-st-secondary/50 border-none rounded-2xl py-5 pl-6 pr-16 focus:ring-4 focus:ring-st-accent/10 font-bold transition-all placeholder-st-charcoal/20"
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim() || loading}
                className="absolute right-2 top-2 bottom-2 w-12 bg-st-charcoal text-st-primary rounded-xl flex items-center justify-center hover:bg-st-accent hover:text-st-charcoal transition-all disabled:opacity-30"
              >
                <Send size={18} />
              </button>
            </div>
            <div className="mt-4 flex justify-center gap-6">
               <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-[0.2em] text-st-charcoal/20">
                  <Calendar size={10} /> Schedule
               </div>
               <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-[0.2em] text-st-charcoal/20">
                  <MapPin size={10} /> Explore
               </div>
               <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-[0.2em] text-st-charcoal/20">
                  <DollarSign size={10} /> Invest
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIChatbot;
