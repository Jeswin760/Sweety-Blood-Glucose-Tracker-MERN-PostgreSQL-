import { useEffect, useState } from 'react';
const slots=[['morning_fasting','Morning (fasting)'],['after_breakfast','After breakfast'],['after_lunch','After lunch'],['after_dinner','After dinner']];
const today=()=>new Date().toISOString().slice(0,10);
export default function ReadingForm({initial,onSave,onCancel,busy}) {
 const [date,setDate]=useState(initial?.reading_date?.slice(0,10)||today());
 const [slot,setSlot]=useState(initial?.time_slot||'morning_fasting');
 const [value,setValue]=useState(initial?.glucose_value??'');
 const [error,setError]=useState('');
 useEffect(()=>{setDate(initial?.reading_date?.slice(0,10)||today());setSlot(initial?.time_slot||'morning_fasting');setValue(initial?.glucose_value??'')},[initial]);
 async function submit(e){e.preventDefault();const n=Number(value);if(!date||date>today()){setError('Choose today or an earlier date.');return}if(!Number.isInteger(n)||n<40||n>600){setError('Enter a whole number from 40 to 600.');return}setError('');await onSave({reading_date:date,time_slot:slot,glucose_value:n})}
 return <form className="reading-form" onSubmit={submit}><div className="form-heading"><div><h3>{initial?'Edit reading':'Add a reading'}</h3><p>Record a glucose measurement.</p></div></div><label>Date<input type="date" max={today()} value={date} onChange={e=>setDate(e.target.value)} required/></label><label>Time slot<select value={slot} onChange={e=>setSlot(e.target.value)}>{slots.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label><label>Glucose value (mg/dL)<input type="number" min="40" max="600" step="1" value={value} onChange={e=>setValue(e.target.value)} placeholder="e.g. 105" required/></label>{error&&<p className="form-error">{error}</p>}<div className="form-actions"><button className="btn primary" disabled={busy}>{busy?'Saving…':initial?'Save changes':'Add reading'}</button>{onCancel&&<button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>}</div></form>
}
