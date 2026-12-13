import React, { useEffect, useMemo, useState } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Wallet, TrendingUp, ReceiptText, Plus, Download, Search, Trash2, Pencil, X, CalendarDays, Tag, LayoutDashboard, Settings, CircleHelp, ArrowUpRight, ChevronDown } from 'lucide-react';

const DEFAULT_CATEGORIES = [
  { name: 'Food', color: '#f59e0b' }, { name: 'Transport', color: '#38bdf8' },
  { name: 'Bills', color: '#a78bfa' }, { name: 'Shopping', color: '#f472b6' },
  { name: 'Entertainment', color: '#34d399' }, { name: 'Other', color: '#94a3b8' }
];
const COLORS = ['#f59e0b','#38bdf8','#a78bfa','#f472b6','#34d399','#94a3b8','#fb7185','#818cf8'];
const money = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(n || 0));
const today = () => new Date().toISOString().slice(0,10);
const monthKey = d => String(d || '').slice(0,7);
const monthLabel = key => new Date(`${key}-01T00:00:00`).toLocaleDateString('en-IN',{month:'short',year:'numeric'});

export default function App() {
  const [expenses, setExpenses] = useState(() => JSON.parse(localStorage.getItem('pocketpilot_expenses') || '[]'));
  const [categories, setCategories] = useState(() => JSON.parse(localStorage.getItem('pocketpilot_categories') || 'null') || DEFAULT_CATEGORIES);
  const [activeMonth, setActiveMonth] = useState(monthKey(today()));
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All categories');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showCategories, setShowCategories] = useState(false);
  const [form, setForm] = useState({ amount:'', category:'Food', date:today(), note:'' });
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  useEffect(() => localStorage.setItem('pocketpilot_expenses', JSON.stringify(expenses)), [expenses]);
  useEffect(() => localStorage.setItem('pocketpilot_categories', JSON.stringify(categories)), [categories]);
  useEffect(() => { if (!toast) return; const t=setTimeout(()=>setToast(''),2600); return ()=>clearTimeout(t); }, [toast]);

  const monthExpenses = useMemo(() => expenses.filter(e => monthKey(e.date) === activeMonth), [expenses, activeMonth]);
  const total = monthExpenses.reduce((s,e)=>s+Number(e.amount),0);
  const previousKey = useMemo(() => { const d=new Date(`${activeMonth}-01T00:00:00`); d.setMonth(d.getMonth()-1); return monthKey(d.toISOString()); },[activeMonth]);
  const previousTotal = expenses.filter(e=>monthKey(e.date)===previousKey).reduce((s,e)=>s+Number(e.amount),0);
  const change = previousTotal ? ((total-previousTotal)/previousTotal)*100 : null;
  const filtered = monthExpenses.filter(e => (categoryFilter==='All categories'||e.category===categoryFilter) && `${e.note} ${e.category}`.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>b.date.localeCompare(a.date));
  const pieData = categories.map(c=>({name:c.name,value:monthExpenses.filter(e=>e.category===c.name).reduce((s,e)=>s+Number(e.amount),0),color:c.color})).filter(x=>x.value>0);
  const trendData = Array.from({length:6},(_,i)=>{const d=new Date(`${activeMonth}-01T00:00:00`);d.setMonth(d.getMonth()-(5-i));const key=monthKey(d.toISOString());return {month:d.toLocaleDateString('en-IN',{month:'short'}),amount:expenses.filter(e=>monthKey(e.date)===key).reduce((s,e)=>s+Number(e.amount),0)};});
  const openAdd = () => { setEditing(null); setForm({amount:'',category:categories[0]?.name||'Other',date:today(),note:''}); setError(''); setShowForm(true); };
  const openEdit = e => { setEditing(e.id); setForm({amount:String(e.amount),category:e.category,date:e.date,note:e.note||''}); setError(''); setShowForm(true); };
  const saveExpense = ev => { ev.preventDefault(); if (!form.amount || Number(form.amount)<=0) return setError('Enter an amount greater than zero.'); if (!form.category) return setError('Choose a category.'); if (!form.date) return setError('Choose a date.');
    const item={id:editing||crypto.randomUUID(),amount:Number(form.amount),category:form.category,date:form.date,note:form.note.trim()};
    setExpenses(old=>editing?old.map(e=>e.id===editing?item:e):[item,...old]); setActiveMonth(monthKey(item.date)); setShowForm(false); setToast(editing?'Expense updated':'Expense added successfully');
  };
  const deleteExpense = id => { if(window.confirm('Delete this expense?')) {setExpenses(old=>old.filter(e=>e.id!==id));setToast('Expense deleted');} };
  const exportCSV = () => { const rows=[['Amount','Category','Date','Note'],...expenses.map(e=>[e.amount,e.category,e.date,e.note||''])]; const csv=rows.map(r=>r.map(v=>`"${String(v).replaceAll('"','""')}"`).join(',')).join('\n'); const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}); const url=URL.createObjectURL(blob); const a=document.createElement('a');a.href=url;a.download='pocketpilot-expenses.csv';a.click();URL.revokeObjectURL(url);setToast('CSV downloaded'); };
  const addCategory = () => { const name=window.prompt('Enter a category name'); if(!name?.trim())return; if(categories.some(c=>c.name.toLowerCase()===name.trim().toLowerCase()))return setToast('Category already exists'); setCategories(old=>[...old,{name:name.trim(),color:COLORS[old.length%COLORS.length]}]);setToast('Category added'); };
  const removeCategory = name => { if(expenses.some(e=>e.category===name)) return setToast('This category is in use and cannot be deleted'); if(categories.length<=1)return setToast('Keep at least one category'); if(window.confirm(`Delete category ${name}?`))setCategories(old=>old.filter(c=>c.name!==name)); };

  return <div className="app-shell">
    <aside className="sidebar"><div className="brand"><div className="brand-mark"><Wallet size={21}/></div><span>Pocket<span className="brand-light">Pilot</span></span></div>
      <div className="side-label">WORKSPACE</div><button className="nav-item active"><LayoutDashboard size={18}/> Overview</button><button className="nav-item" onClick={()=>setShowCategories(true)}><Tag size={18}/> Categories</button>
      <div className="side-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={18}/></div><b>Need a hand?</b><p>Your spending data stays on this device.</p><button onClick={()=>setToast('Tip: add expenses and review your monthly charts.')}>Quick tip <ArrowUpRight size={14}/></button></div><div className="profile"><div className="avatar">PP</div><div><b>Personal account</b><small>Local workspace</small></div><ChevronDown size={16}/></div></div>
    </aside>
    <main className="main"><header className="topbar"><div><div className="eyebrow">YOUR FINANCES / OVERVIEW</div><h1>Good day <span>👋</span></h1><p className="subheading">Here's what's happening with your money.</p></div><div className="top-actions"><label className="month-select"><CalendarDays size={16}/><input type="month" value={activeMonth} onChange={e=>setActiveMonth(e.target.value)}/></label><button className="primary-btn" onClick={openAdd}><Plus size={17}/> Add expense</button></div></header>
      <section className="stats-grid"><Stat icon={<Wallet/>} label="Total spent this month" value={money(total)} detail={change===null?'No previous month data':`${Math.abs(change).toFixed(1)}% ${change>0?'more':'less'} than last month`} positive={change!==null&&change<=0}/><Stat icon={<ReceiptText/>} label="Transactions" value={monthExpenses.length} detail="Recorded this month"/><Stat icon={<TrendingUp/>} label="Average per transaction" value={money(monthExpenses.length?total/monthExpenses.length:0)} detail="Based on this month's entries"/></section>
      <section className="content-grid"><div className="panel expense-panel"><div className="panel-heading"><div><h2>Recent expenses</h2><p>Your transactions for {monthLabel(activeMonth)}</p></div><button className="text-btn" onClick={exportCSV}><Download size={16}/> Export CSV</button></div>
        <div className="filters"><div className="searchbox"><Search size={16}/><input placeholder="Search expenses..." value={query} onChange={e=>setQuery(e.target.value)}/></div><select value={categoryFilter} onChange={e=>setCategoryFilter(e.target.value)}><option>All categories</option>{categories.map(c=><option key={c.name}>{c.name}</option>)}</select></div>
        <div className="table-wrap"><table><thead><tr><th>DESCRIPTION</th><th>CATEGORY</th><th>DATE</th><th className="right">AMOUNT</th><th></th></tr></thead><tbody>{filtered.map(e=><tr key={e.id}><td><div className="expense-name"><span className="expense-dot" style={{background:categories.find(c=>c.name===e.category)?.color||'#94a3b8'}}></span><span><b>{e.note||e.category}</b><small>{e.note?e.category:'Expense'}</small></span></div></td><td><span className="category-pill">{e.category}</span></td><td className="date-cell">{new Date(`${e.date}T00:00:00`).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</td><td className="right amount-cell">{money(e.amount)}</td><td><div className="row-actions"><button title="Edit" onClick={()=>openEdit(e)}><Pencil size={15}/></button><button title="Delete" onClick={()=>deleteExpense(e.id)}><Trash2 size={15}/></button></div></td></tr>)}{filtered.length===0&&<tr><td colSpan="5"><div className="empty"><div className="empty-icon"><ReceiptText/></div><b>No expenses found</b><span>{monthExpenses.length?'Try changing your search or filter.':'Add your first expense to get started.'}</span>{!monthExpenses.length&&<button className="primary-btn small" onClick={openAdd}><Plus size={15}/> Add expense</button>}</div></td></tr>}</tbody></table></div>
        <div className="table-footer">Showing <b>{filtered.length}</b> of <b>{monthExpenses.length}</b> transactions <span>Stored securely in this browser</span></div>
      </div>
      <div className="right-column"><div className="panel chart-panel"><div className="panel-heading"><div><h2>Spending by category</h2><p>Where your money goes</p></div><button className="icon-btn" onClick={()=>setShowCategories(true)}><Settings size={17}/></button></div>{pieData.length?<><div className="pie-wrap"><ResponsiveContainer width="100%" height={190}><PieChart><Pie data={pieData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={82} paddingAngle={3}>{pieData.map((d,i)=><Cell key={d.name} fill={d.color}/>)}</Pie><Tooltip formatter={v=>money(v)}/></PieChart></ResponsiveContainer><div className="pie-center"><b>{money(total)}</b><span>Total spent</span></div></div><div className="legend">{pieData.map(d=><div key={d.name}><span><i style={{background:d.color}}/>{d.name}</span><b>{Math.round(d.value/(total||1)*100)}%</b></div>)}</div></>:<div className="chart-empty">Your category chart will appear after you add expenses.</div>}</div>
      <div className="panel trend-panel"><div className="panel-heading"><div><h2>Monthly trend</h2><p>Spending over the last 6 months</p></div></div><div className="trend-chart"><ResponsiveContainer width="100%" height={190}><BarChart data={trendData} margin={{top:8,right:0,left:-18,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5"/><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill:'#8791a2',fontSize:11}}/><YAxis axisLine={false} tickLine={false} tick={{fill:'#8791a2',fontSize:10}} tickFormatter={v=>v>=1000?`${Math.round(v/1000)}k`:v}/><Tooltip formatter={v=>money(v)}/><Bar dataKey="amount" fill="#536df5" radius={[5,5,0,0]} maxBarSize={27}/></BarChart></ResponsiveContainer></div></div></div></section>
      <footer className="footer">© 2026 PocketPilot <span>Simple money habits, smarter decisions.</span></footer>
    </main>
    {showForm&&<div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&setShowForm(false)}><div className="modal"><div className="modal-head"><div><h2>{editing?'Edit expense':'Add an expense'}</h2><p>Enter the details of your transaction.</p></div><button className="icon-btn" onClick={()=>setShowForm(false)}><X/></button></div><form onSubmit={saveExpense}><label>Amount (₹)<input autoFocus type="number" min="0.01" step="0.01" placeholder="e.g. 450" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/></label><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.map(c=><option key={c.name}>{c.name}</option>)}</select></label><label>Date<input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label><label>Note <span className="optional">Optional · max 120 characters</span><input maxLength="120" placeholder="What was this expense for?" value={form.note} onChange={e=>setForm({...form,note:e.target.value})}/></label>{error&&<div className="error">{error}</div>}<div className="modal-actions"><button type="button" className="secondary-btn" onClick={()=>setShowForm(false)}>Cancel</button><button className="primary-btn" type="submit">{editing?'Save changes':'Add expense'}</button></div></form></div></div>}
    {showCategories&&<div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&setShowCategories(false)}><div className="modal"><div className="modal-head"><div><h2>Manage categories</h2><p>Organize your expenses with categories.</p></div><button className="icon-btn" onClick={()=>setShowCategories(false)}><X/></button></div><div className="category-list">{categories.map(c=><div className="category-row" key={c.name}><span><i style={{background:c.color}}/>{c.name}</span><button onClick={()=>removeCategory(c.name)} title="Delete category"><Trash2 size={16}/></button></div>)}</div><div className="modal-actions"><button className="secondary-btn" onClick={()=>setShowCategories(false)}>Close</button><button className="primary-btn" onClick={addCategory}><Plus size={16}/> Add category</button></div></div></div>}
    {toast&&<div className="toast">{toast}</div>}
  </div>;
}
function Stat({icon,label,value,detail,positive}){return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className="stat-icon">{icon}</div></div><div className="stat-value">{value}</div><div className={`stat-detail ${positive?'good':''}`}>{detail}</div></div>}
