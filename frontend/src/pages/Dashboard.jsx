import { useEffect,useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import StatCard from '../components/StatCard';
import ReadingTable from '../components/ReadingTable';
export default function Dashboard(){
    const [report,setReport]=useState(null),
    [error,setError]=useState('');
    useEffect(()=>{api.get('/reports/daily').then(r=>setReport(r.data.data)).catch(()=>setError('Could not load today’s report.'))},[]);
    return <>
    <div className="page-intro"><div>
        <h1>Dashboard</h1>
        <p>Here’s an overview of your readings for today.</p>
        </div>
        <Link className="btn primary" to="/readings">＋ Add reading</Link>
        </div>{error&&<p className="form-error">{error}</p>}
        <div className="stats-grid">
            <StatCard label="Total readings" value={report?.total_count??'—'} unit="" tone="blue" hint="Recorded today"/><StatCard label="Highest reading" value={report?.highest} tone="peach"/>
            <StatCard label="Lowest reading" value={report?.lowest} tone="mint"/>
            <StatCard label="Average reading" value={report?.average} tone="lavender"/>
            </div><section className="panel">
                <div className="panel-heading">
                    <div>
                        <h3>Today’s readings</h3>
                        <p>Your individual measurements by time slot.</p>
                        </div>
                        <Link to="/reports">View reports →</Link>
                        </div>
                        <ReadingTable readings={report?.readings||[]}/>
                        </section>
                        </>
                        }
