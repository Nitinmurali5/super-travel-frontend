import { useState, useEffect } from 'react';
import { Shield, Users, Map as MapIcon, Search, Loader2, TrendingUp, Activity, Terminal, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users')
      ]);
      setData(statsRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      console.error('Admin Fetch Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleAdminRole = async (userId, currentRole) => {
    try {
      const newRole = currentRole === 'admin' ? 'user' : 'admin';
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      fetchAdminData(); // Refresh
    } catch (err) {
      alert('Failed to modify security clearance.');
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-st-primary flex flex-col items-center justify-center p-8">
        <Loader2 className="w-12 h-12 text-st-accent animate-spin mb-4" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-st-charcoal/40 animate-pulse">Initializing Command Center</p>
      </div>
    );
  }

  return (
    <div className="bg-st-primary min-h-screen pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Area */}
        <header className="mb-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="flex items-center gap-4 mb-4">
             <Shield className="text-st-accent" size={24} />
             <span className="text-st-accent text-[10px] font-black uppercase tracking-[0.4em]">Administrative Authority</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-black uppercase tracking-tighter text-st-charcoal leading-[0.85]">
            Command <br /> <span className="text-st-accent">Center</span>
          </h1>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          {[
            { label: 'Active Personnel', value: data?.stats?.totalUsers, icon: Users, trend: '+12%' },
            { label: 'Dossiers Created', value: data?.stats?.totalTrips, icon: MapIcon, trend: '+5%' },
            { label: 'Global Ledger', value: `$${data?.stats?.totalExpenses?.toLocaleString()}`, icon: TrendingUp, trend: '+18%' },
            { label: 'System Uptime', value: '99.9%', icon: Terminal, trend: 'Optimal' },
          ].map((stat, idx) => (
            <div key={idx} className="bg-white p-10 rounded-[2.5rem] border border-st-charcoal/5 shadow-2xl shadow-st-charcoal/5 group hover:bg-st-charcoal transition-all duration-500">
              <div className="flex justify-between items-start mb-8">
                <div className="p-4 bg-st-secondary rounded-2xl group-hover:bg-st-accent transition-colors">
                  <stat.icon size={20} className="text-st-charcoal" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-st-accent">{stat.trend}</span>
              </div>
              <div className="text-[10px] font-black uppercase tracking-widest text-st-charcoal/30 group-hover:text-st-primary/40 mb-2">{stat.label}</div>
              <div className="text-4xl font-black text-st-charcoal group-hover:text-st-primary tracking-tighter">
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* User Management Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* User Table Card */}
          <div className="lg:col-span-8 bg-white rounded-[3rem] shadow-2xl shadow-st-charcoal/5 border border-st-charcoal/5 overflow-hidden">
            <div className="px-12 py-10 border-b border-st-charcoal/5 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-st-secondary/30">
              <div>
                <h3 className="text-2xl font-black uppercase tracking-tighter text-st-charcoal">Security Registry</h3>
                <p className="text-[9px] font-black uppercase tracking-widest text-st-charcoal/30 mt-1">Personnel Authorization Management</p>
              </div>
              <div className="relative">
                <Search size={14} className="absolute left-6 top-1/2 -translate-y-1/2 text-st-charcoal/30" />
                <input 
                  type="text" 
                  placeholder="Search Registry..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-14 pr-8 py-4 bg-white border-none rounded-full text-[10px] font-black uppercase tracking-widest focus:ring-4 focus:ring-st-accent/10 outline-none w-full md:w-64 transition-all"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-st-secondary/10 border-b border-st-charcoal/5">
                    <th className="px-12 py-6 text-[9px] font-black uppercase tracking-widest text-st-charcoal/40">Identifier</th>
                    <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-st-charcoal/40 text-center">Clearance</th>
                    <th className="px-12 py-6 text-[9px] font-black uppercase tracking-widest text-st-charcoal/40 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-st-charcoal/5">
                  {filteredUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-st-secondary/30 transition-colors">
                      <td className="px-12 py-8">
                        <div className="flex items-center gap-6">
                           <div className="w-12 h-12 rounded-full bg-st-secondary flex items-center justify-center font-black text-st-accent border border-st-charcoal/5 overflow-hidden">
                              <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                           </div>
                           <div>
                              <div className="text-sm font-black uppercase tracking-tight text-st-charcoal">{user.name}</div>
                              <div className="text-[10px] font-medium text-st-charcoal/40">{user.email}</div>
                           </div>
                        </div>
                      </td>
                      <td className="px-8 py-8 text-center">
                        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${user.role === 'admin' ? 'bg-st-accent text-st-charcoal' : 'bg-st-secondary text-st-charcoal/40'}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-12 py-8 text-right">
                        <button 
                          onClick={() => toggleAdminRole(user._id, user.role)}
                          className="text-[9px] font-black uppercase tracking-widest text-st-accent hover:text-st-charcoal transition-colors border-b border-st-accent/20 pb-1"
                        >
                          {user.role === 'admin' ? 'Revoke Admin' : 'Grant Admin'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Activity Log / Feed */}
          <div className="lg:col-span-4 space-y-8">
             <div className="bg-st-charcoal rounded-[3rem] p-10 text-st-primary relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                   <Activity size={60} />
                </div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-st-accent mb-10">Recent Logins</h3>
                <div className="space-y-6">
                   {users.slice(0, 5).map((u, i) => (
                      <div key={i} className="flex items-center gap-4 group cursor-pointer">
                         <div className="w-1.5 h-1.5 bg-st-accent rounded-full"></div>
                         <div className="flex-1">
                            <div className="text-[10px] font-black uppercase tracking-widest">{u.name}</div>
                            <div className="text-[8px] text-st-primary/30 uppercase tracking-widest mt-1">Verified Session</div>
                         </div>
                         <ExternalLink size={12} className="text-st-primary/20 group-hover:text-st-accent transition-colors" />
                      </div>
                   ))}
                </div>
             </div>

             <div className="bg-white rounded-[3rem] p-10 border border-st-charcoal/5">
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-st-charcoal/30 mb-8 text-center">System Protocol</h3>
                <div className="space-y-4">
                   <div className="p-4 bg-st-secondary rounded-2xl">
                      <div className="text-[8px] font-black uppercase tracking-widest text-st-charcoal/30 mb-1">Database Shard</div>
                      <div className="text-[10px] font-black uppercase text-st-charcoal">AC-MONGODB-CLUSTER-01</div>
                   </div>
                   <div className="p-4 bg-st-secondary rounded-2xl">
                      <div className="text-[8px] font-black uppercase tracking-widest text-st-charcoal/30 mb-1">API Node</div>
                      <div className="text-[10px] font-black uppercase text-st-charcoal">VITE-NODE-RUNTIME v8.0</div>
                   </div>
                </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
