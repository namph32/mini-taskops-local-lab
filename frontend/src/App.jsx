import React, { useEffect, useState } from 'react';
const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4100';
export default function App() {
  const [tasks, setTasks] = useState([]); const [health, setHealth] = useState(null); const [title, setTitle] = useState(''); const [description, setDescription] = useState(''); const [error, setError] = useState('');
  async function loadTasks(){ const r=await fetch(`${API}/api/tasks`); if(!r.ok) throw new Error('Failed to load tasks'); setTasks(await r.json()); }
  async function loadHealth(){ const r=await fetch(`${API}/health`); setHealth(await r.json()); }
  useEffect(()=>{ loadTasks().catch(e=>setError(e.message)); loadHealth().catch(()=>setHealth({app:'?',db:'?',storage:'?'})); },[]);
  async function createTask(e){ e.preventDefault(); const r=await fetch(`${API}/api/tasks`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title,description})}); if(!r.ok){setError('Create task failed'); return;} setTitle(''); setDescription(''); await loadTasks(); }
  async function toggleStatus(task){ const next = task.status==='open'?'done':'open'; const r=await fetch(`${API}/api/tasks/${task.id}/status`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:next})}); if(r.ok) await loadTasks(); }
  async function uploadFile(task,file){ const form=new FormData(); form.append('file', file); const r=await fetch(`${API}/api/tasks/${task.id}/attachment`,{method:'POST',body:form}); if(r.ok) await loadTasks(); else setError('Upload failed'); }
  return <div style={{maxWidth:900,margin:'0 auto',padding:24,fontFamily:'Arial'}}>
    <h1>Mini TaskOps</h1>
    <p>Frontend: 4200 · Backend: 4100 · PostgreSQL: 55432</p>
    {health && <p>Health → app: {health.app}, db: {health.db}, storage: {health.storage}</p>}
    {error && <p style={{color:'crimson'}}>{error}</p>}
    <form onSubmit={createTask} style={{marginBottom:24}}>
      <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Title" style={{display:'block',width:'100%',marginBottom:8,padding:8}} />
      <textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Description" style={{display:'block',width:'100%',marginBottom:8,padding:8}} />
      <button type='submit'>Create</button>
    </form>
    {tasks.map(task => <div key={task.id} style={{border:'1px solid #ddd',padding:12,marginBottom:12}}>
      <strong>{task.title}</strong> <span>{task.status}</span>
      <p>{task.description || 'No description'}</p>
      {task.attachment_url && <p><a href={`${API}${task.attachment_url}`} target='_blank'>{task.attachment_name}</a></p>}
      <button onClick={()=>toggleStatus(task)}>Toggle Status</button>
      <input type='file' onChange={e=>e.target.files?.[0] && uploadFile(task, e.target.files[0])} />
    </div>)}
  </div>;
}
