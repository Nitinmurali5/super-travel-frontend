import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, DollarSign, Wallet, ArrowRight, Loader2, Sparkles, TrendingUp } from 'lucide-react';
import api from '../utils/api';

const ExpenseManager = () => {
  const { id } = useParams();
  const [trip, setTrip] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [balances, setBalances] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [tripRes, expenseRes] = await Promise.all([
          api.get(`/trips/${id}`),
          api.get(`/trips/${id}/expenses`)
        ]);
        setTrip(tripRes.data);
        setExpenses(Array.isArray(expenseRes.data) ? expenseRes.data : []);
      } catch (err) {
        console.error('Error fetching ledger data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleAddExpense = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    const description = e.target.description.value;
    const amount = Number(e.target.amount.value);
    const date = e.target.date.value;
    const category = e.target.category.value;

    try {
      const { data } = await api.post(`/trips/${id}/expenses`, {
        description,
        amount,
        date,
        category
      });
      setExpenses([data, ...expenses]);
      setIsAddExpenseOpen(false);
    } catch (err) {
      console.error('Error adding expense:', err);
      alert('Failed to save expense.');
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-st-primary flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-st-accent animate-spin mb-4" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-st-charcoal/40">Synchronizing Ledger</p>
      </div>
    );
  }

  const actualSpent = Array.isArray(expenses) ? expenses.reduce((acc, curr) => acc + curr.amount, 0) : 0;
  
  // Calculate planned buffer from activities that don't have a matching expense yet
  // For simplicity, we'll just sum all estimates from the itinerary
  const totalPlanned = (trip?.itinerary || []).reduce((acc, day) => {
    return acc + (day.activities || []).reduce((a, act) => a + (act.estimatedCost || 0), 0);
  }, 0);

  const budget = trip?.budget || 2000;
  const forecastTotal = actualSpent + totalPlanned;
  const isOverBudget = forecastTotal > budget;

  const getCurrencySymbol = (code) => {
    const symbols = {
      'USD': '$',
      'EUR': '€',
      'GBP': '£',
      'INR': '₹'
    };
    return symbols[code] || '$';
  };

  return (
    <div className="bg-st-primary min-h-screen pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Area */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div>
            <div className="flex items-center gap-4 mb-4">
               <Link to={`/trips/${id}`} className="text-st-accent hover:text-st-charcoal transition-colors">
                  <ArrowLeft size={18} />
               </Link>
               <span className="text-st-accent text-[10px] font-black uppercase tracking-[0.4em]">Audit Trail</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black uppercase tracking-tighter text-st-charcoal leading-[0.85]">
              Capital <br /> <span className="text-st-accent">Ledger</span>
            </h1>
          </div>
          <button 
            onClick={() => setIsAddExpenseOpen(true)}
            className="group relative inline-flex items-center gap-4 bg-st-charcoal text-st-primary px-10 py-5 rounded-full overflow-hidden transition-all duration-500 self-start">
             <div className="absolute inset-0 bg-st-accent translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
             <Plus size={18} className="relative z-10 group-hover:text-st-charcoal" />
             <span className="relative z-10 text-[10px] font-black uppercase tracking-[0.2em] group-hover:text-st-charcoal">Log Transaction</span>
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Summary Column */}
          <div className="lg:col-span-4 space-y-12">
            
            <div className="bg-white rounded-[3rem] shadow-2xl shadow-st-charcoal/5 border border-st-charcoal/5 p-12 relative overflow-hidden group animate-in fade-in slide-in-from-left-8 duration-1000">
               <div className="absolute top-0 right-0 p-10 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-1000">
                  <Wallet size={120} className="text-st-charcoal" />
               </div>
               
               <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-st-charcoal/30 mb-8">Aggregated Spend</h3>
               <div className="text-6xl font-black text-st-charcoal tracking-tighter flex items-baseline gap-2 mb-12">
                 <span className="text-3xl text-st-accent">{getCurrencySymbol(trip?.currency)}</span>
                 {actualSpent.toLocaleString(undefined, { minimumFractionDigits: 0 })}
               </div>
               
               <div className="space-y-6">
                  <div className="flex justify-between items-end">
                     <div className="text-[9px] font-black uppercase tracking-widest text-st-charcoal/30">Utilization</div>
                     <div className={`text-xs font-black uppercase tracking-widest ${isOverBudget ? 'text-red-500' : 'text-st-charcoal/60'}`}>
                       {Math.round((forecastTotal / budget) * 100)}% of Limit
                     </div>
                  </div>
                  
                  <div className="relative h-4 bg-st-secondary rounded-full overflow-hidden border border-st-charcoal/5 p-1">
                     <div 
                       className="absolute left-1 top-1 bottom-1 bg-st-charcoal rounded-full transition-all duration-[2000ms] ease-super" 
                       style={{ width: `${Math.min(100, (actualSpent/budget)*100)}%`, zIndex: 2 }}
                     ></div>
                     <div 
                       className="absolute left-1 top-1 bottom-1 bg-st-accent/40 rounded-full transition-all duration-[2000ms] delay-500 ease-super" 
                       style={{ width: `${Math.min(100, (forecastTotal/budget)*100)}%`, zIndex: 1 }}
                     ></div>
                  </div>
                  
                  <div className="flex justify-between text-[8px] font-black uppercase tracking-widest text-st-charcoal/30">
                     <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-st-charcoal rounded-full"></div>
                        <span>Actual</span>
                     </div>
                     <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-st-accent/40 rounded-full"></div>
                        <span>Projected</span>
                     </div>
                  </div>
               </div>
            </div>

            {/* Settle Up logic would go here if multi-user is active */}
            <div className="bg-st-secondary/50 rounded-[3rem] p-12 border border-st-charcoal/5 animate-in fade-in slide-in-from-left-8 duration-1000 delay-300">
               <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-st-charcoal/30 mb-8 text-center">Settlement Protocol</h3>
               <div className="flex flex-col items-center justify-center text-center space-y-4">
                  <TrendingUp className="text-st-accent w-10 h-10 mb-2" />
                  <p className="text-sm font-black uppercase tracking-tighter text-st-charcoal">All accounts balanced</p>
                  <p className="text-[10px] leading-relaxed text-st-charcoal/40 uppercase tracking-widest px-6">
                     Transactions are currently synchronized across all authorized collaborators.
                  </p>
               </div>
            </div>
          </div>

          {/* Transactions List */}
          <div className="lg:col-span-8 space-y-8 animate-in fade-in slide-in-from-right-8 duration-1000">
            <div className="flex items-center justify-between px-6">
               <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-st-charcoal/40">Verified Entries</h3>
               <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            </div>

            <div className="space-y-4">
              {Array.isArray(expenses) && expenses.length > 0 ? (
                expenses.map((expense, idx) => (
                  <div 
                    key={expense._id} 
                    className="group bg-white hover:bg-st-secondary rounded-[2rem] p-8 border border-st-charcoal/5 transition-all duration-500 flex flex-col md:flex-row md:items-center justify-between gap-8 shadow-sm hover:shadow-xl hover:shadow-st-charcoal/5"
                  >
                    <div className="flex items-center gap-8">
                       <div className="w-16 h-16 bg-st-secondary group-hover:bg-white rounded-2xl flex flex-col items-center justify-center transition-colors">
                          <span className="text-[9px] font-black uppercase tracking-widest text-st-charcoal/30">
                            {new Date(expense.date).toLocaleDateString('en-US', { month: 'short' })}
                          </span>
                          <span className="text-xl font-black text-st-charcoal">
                            {new Date(expense.date).toLocaleDateString('en-US', { day: 'numeric' })}
                          </span>
                       </div>
                       <div>
                          <h4 className="text-xl font-black uppercase tracking-tighter text-st-charcoal group-hover:text-st-accent transition-colors">
                             {expense.description}
                          </h4>
                          <div className="flex items-center gap-4 mt-2">
                             <span className="text-[9px] font-black uppercase tracking-widest text-st-charcoal/40 px-3 py-1 bg-st-secondary rounded-full">
                                {expense.category}
                             </span>
                             <div className="w-1 h-1 bg-st-charcoal/10 rounded-full"></div>
                             <span className="text-[9px] font-black uppercase tracking-widest text-st-accent">
                                {expense.paidBy?.name || 'Owner'}
                             </span>
                          </div>
                       </div>
                    </div>

                    <div className="flex flex-row md:flex-col items-end justify-between md:justify-center">
                       <div className="text-2xl font-black text-st-charcoal tracking-tighter">
                          {getCurrencySymbol(trip?.currency)}{expense.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                       </div>
                       <div className="text-[9px] font-black uppercase tracking-widest text-st-charcoal/20">Finalized</div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-white rounded-[3rem] py-32 flex flex-col items-center justify-center text-center border border-st-charcoal/5">
                   <div className="w-16 h-16 bg-st-secondary rounded-full flex items-center justify-center mb-6">
                      <DollarSign className="text-st-charcoal/20" />
                   </div>
                   <h4 className="text-xl font-black uppercase tracking-tighter text-st-charcoal opacity-40">No entries detected</h4>
                   <p className="text-[10px] uppercase tracking-widest text-st-charcoal/20 mt-2">Log your first transaction above</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Expense Modal */}
      {isAddExpenseOpen && (
        <div className="fixed inset-0 bg-st-charcoal/80 backdrop-blur-xl flex items-center justify-center p-4 z-[100] animate-in fade-in duration-500">
          <div className="bg-white rounded-[3rem] w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-500">
            <div className="px-12 py-10 border-b border-st-charcoal/5 flex justify-between items-center bg-st-secondary/30">
              <div className="flex flex-col">
                <h3 className="text-3xl font-black uppercase tracking-tighter text-st-charcoal">Ledger Entry</h3>
                <p className="text-[9px] font-black uppercase tracking-widest text-st-accent mt-1">Append New Transaction</p>
              </div>
              <button onClick={() => setIsAddExpenseOpen(false)} className="w-10 h-10 rounded-xl bg-st-secondary flex items-center justify-center text-st-charcoal hover:bg-red-50 hover:text-red-500 transition-all">
                <X size={18} />
              </button>
            </div>
            <form className="p-12 space-y-8" onSubmit={handleAddExpense}>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-st-charcoal/40 mb-3 ml-1">Expense Handle</label>
                <input type="text" name="description" required placeholder="E.G. HOTEL RITZ" className="w-full bg-st-secondary border-none rounded-2xl py-5 px-6 focus:ring-4 focus:ring-st-accent/10 font-bold transition-all text-sm uppercase outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-st-charcoal/40 mb-3 ml-1">Amount ({getCurrencySymbol(trip?.currency)})</label>
                  <input type="number" name="amount" required step="0.01" placeholder="0.00" className="w-full bg-st-secondary border-none rounded-2xl py-5 px-6 focus:ring-4 focus:ring-st-accent/10 font-bold transition-all outline-none" />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-st-charcoal/40 mb-3 ml-1">Category</label>
                  <select name="category" className="w-full bg-st-secondary border-none rounded-2xl py-5 px-6 focus:ring-4 focus:ring-st-accent/10 font-bold transition-all text-sm uppercase outline-none appearance-none">
                    <option value="Misc">Misc</option>
                    <option value="Food">Food</option>
                    <option value="Transport">Transport</option>
                    <option value="Accommodation">Accommodation</option>
                    <option value="Activity">Activity</option>
                    <option value="Shopping">Shopping</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-st-charcoal/40 mb-3 ml-1">Timestamp</label>
                <input type="date" name="date" required className="w-full bg-st-secondary border-none rounded-2xl py-5 px-6 focus:ring-4 focus:ring-st-accent/10 font-bold transition-all outline-none" />
              </div>
              <div className="pt-4 flex gap-6">
                <button type="submit" disabled={isSaving} className="w-full py-5 bg-st-charcoal text-st-primary rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-st-accent hover:text-st-charcoal transition-all shadow-xl shadow-st-charcoal/20 flex items-center justify-center gap-3">
                  {isSaving ? <Loader2 className="animate-spin w-4 h-4" /> : <Sparkles size={14} />} Finalize Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseManager;
