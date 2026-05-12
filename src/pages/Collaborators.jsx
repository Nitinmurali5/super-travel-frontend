import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, UserPlus, Users, Settings, Mail, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import api from '../utils/api';

const Collaborators = () => {
  const { id } = useParams();
  const [data, setData] = useState({ owner: null, collaborators: [] });
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteSent, setInviteSent] = useState(false);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchCollaborators();
  }, [id]);

  const fetchCollaborators = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/trips/${id}/collaborators`);
      setData(data);
    } catch (err) {
      console.error('Error fetching members:', err);
      setError('Failed to load members.');
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await api.post(`/trips/${id}/collaborators`, { email: inviteEmail });
      setInviteSent(true);
      setInviteEmail('');
      fetchCollaborators();
      setTimeout(() => setInviteSent(false), 3000);
    } catch (err) {
      console.error('Error inviting member:', err);
      setError(err.response?.data?.message || 'Failed to send invite.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-st-primary flex flex-col items-center justify-center">
        <Loader2 className="w-10 h-10 text-st-accent animate-spin mb-4" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-st-charcoal/40">Fetching Network</p>
      </div>
    );
  }

  return (
    <div className="bg-st-primary min-h-screen pt-24 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <Link to={`/trips/${id}`} className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-st-charcoal/40 hover:text-st-accent transition-colors mb-8">
          <ArrowLeft size={14} /> Back to Manifest
        </Link>

        <div className="mb-12">
          <h1 className="text-5xl font-black uppercase tracking-tighter text-st-charcoal leading-none">
            Network <span className="text-st-accent">Command</span>
          </h1>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-st-charcoal/40 mt-3">Manage Trip Synergy</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-10">
          {/* Invite Section */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-st-charcoal/5 border border-st-charcoal/5 p-8 sticky top-28">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-st-charcoal/40 mb-6 flex items-center gap-2">
                <UserPlus size={14} className="text-st-accent" />
                Append Member
              </h3>
              <form onSubmit={handleInvite} className="space-y-6">
                <div>
                  <label className="block text-[9px] font-black uppercase tracking-widest text-st-charcoal/30 mb-2 ml-1">Email Coordinates</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
                      <Mail className="h-4 w-4 text-st-charcoal/20" />
                    </div>
                    <input
                      type="email"
                      required
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      className="pl-14 block w-full bg-st-secondary/50 border-none rounded-2xl py-5 focus:ring-4 focus:ring-st-accent/10 font-bold transition-all text-xs"
                      placeholder="USER@NETWORK.COM"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-st-charcoal text-st-primary py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-st-accent hover:text-st-charcoal transition-all shadow-xl shadow-st-charcoal/10 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isSubmitting ? <Loader2 className="animate-spin w-4 h-4" /> : <Sparkles size={14} />} 
                  Dispatch Invite
                </button>
              </form>

              {inviteSent && (
                <div className="mt-6 p-4 bg-green-50 rounded-2xl text-green-700 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 animate-in fade-in zoom-in duration-500">
                  <CheckCircle2 size={16} /> Connection Established
                </div>
              )}

              {error && (
                <div className="mt-6 p-4 bg-red-50 rounded-2xl text-red-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 animate-in fade-in zoom-in duration-500">
                  <AlertCircle size={16} /> {error}
                </div>
              )}
            </div>
          </div>

          {/* List of collaborators */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-[3rem] shadow-2xl shadow-st-charcoal/5 border border-st-charcoal/5 overflow-hidden">
              <div className="px-10 py-8 border-b border-st-charcoal/5 bg-st-secondary/30 flex items-center justify-between">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-st-charcoal/40">Active Nodes</h3>
                <span className="text-[9px] font-black uppercase tracking-widest text-st-accent bg-st-accent/10 px-4 py-1.5 rounded-full">
                  {(data.collaborators?.length || 0) + 1} Channels
                </span>
              </div>
              
              <div className="divide-y divide-st-charcoal/5">
                {/* Owner */}
                {data.owner && (
                  <div className="px-10 py-8 flex items-center justify-between hover:bg-st-secondary/20 transition-all">
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-lg border-2 border-st-accent">
                        <img src={data.owner.avatar} alt={data.owner.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <div className="text-lg font-black uppercase tracking-tighter text-st-charcoal">{data.owner.name}</div>
                        <div className="text-[10px] font-black uppercase tracking-widest text-st-charcoal/30">{data.owner.email}</div>
                      </div>
                    </div>
                    <span className="bg-st-charcoal text-st-primary text-[9px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full">
                      COMMANDER (Owner)
                    </span>
                  </div>
                )}

                {/* Collaborators */}
                {data.collaborators?.map(user => (
                  <div key={user._id} className="px-10 py-8 flex items-center justify-between hover:bg-st-secondary/20 transition-all group">
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-lg border border-st-charcoal/5">
                        <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <div className="text-lg font-black uppercase tracking-tighter text-st-charcoal">{user.name}</div>
                        <div className="text-[10px] font-black uppercase tracking-widest text-st-charcoal/30">{user.email}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <span className="bg-st-accent text-st-charcoal text-[9px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full">
                        OPERATIVE
                      </span>
                      {data.owner?._id === user._id ? null : ( // Assuming current user is owner if they see delete
                        <button className="text-st-charcoal/10 hover:text-red-500 transition-all p-2">
                           <Settings size={18} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Collaborators;
