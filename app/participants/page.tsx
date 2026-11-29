"use client";

import {useEffect,useMemo,useState} from "react";
import {Download,RefreshCw,Search,Users} from "lucide-react";
import {AdminShell,adminApi} from "@/components/admin-shell";

type Member={id:string;name:string;mobile:string;email:string;registerNumber?:string};
type Registration={id:string;reference:string;eventName:string;college:string;status:string;members:Member[]};
type Person=Member&{college:string;events:string[];references:string[]};

export default function ParticipantsPage(){
  const [registrations,setRegistrations]=useState<Registration[]>([]);
  const [query,setQuery]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");

  async function load(){
    setBusy(true);
    setError("");
    try{
      const all:Registration[]=[];
      let page=1;
      let totalPages=1;
      do{
        const params=new URLSearchParams({page:String(page),limit:"100",status:"confirmed"});
        const data=await adminApi("admin/registrations?"+params);
        all.push(...(data.registrations??[]));
        totalPages=Math.max(1,data.pagination?.totalPages??1);
        page+=1;
      }while(page<=totalPages);
      setRegistrations(all);
    }catch(caught){
      setError(caught instanceof Error?caught.message:"Unable to load participants");
    }finally{
      setBusy(false);
    }
  }

  useEffect(()=>{void load();},[]);

  const people=useMemo(()=>{
    const map=new Map<string,Person>();
    for(const registration of registrations){
      for(const member of registration.members){
        const key=member.mobile||member.id;
        const existing=map.get(key);
        if(existing){
          if(!existing.events.includes(registration.eventName))existing.events.push(registration.eventName);
          if(!existing.references.includes(registration.reference))existing.references.push(registration.reference);
        }else{
          map.set(key,{
            ...member,
            college:registration.college,
            events:[registration.eventName],
            references:[registration.reference],
          });
        }
      }
    }
    const term=query.trim().toLowerCase();
    return [...map.values()].filter(person=>
      [person.name,person.mobile,person.email,person.registerNumber??"",person.college,...person.events,...person.references]
        .join(" ").toLowerCase().includes(term)
    );
  },[registrations,query]);

  function exportCsv(){
    const rows=[
      ["Name","Mobile","Email","Register number","College","Events","Registration references"],
      ...people.map(person=>[
        person.name,person.mobile,person.email,person.registerNumber??"",
        person.college,person.events.join("; "),person.references.join("; ")
      ])
    ];
    const csv=rows.map(row=>row.map(value=>'"'+String(value).replace(/"/g,'""')+'"').join(",")).join("\\r\\n");
    const anchor=document.createElement("a");
    anchor.href=URL.createObjectURL(new Blob(["\\uFEFF"+csv],{type:"text/csv"}));
    anchor.download="dataverse-participants.csv";
    anchor.click();
    URL.revokeObjectURL(anchor.href);
  }

  return <AdminShell title="Participants">
    <div className="welcome">
      <div>
        <label className="eyebrow">CONFIRMED REGISTRATIONS · DIRECTORY</label>
        <h1>Participants <em>directory.</em></h1>
        <p>Unique participants from confirmed registrations in your accessible event scope.</p>
      </div>
      <div className="actions">
        <button className="secondary" onClick={exportCsv} disabled={!people.length}><Download/> Export CSV</button>
        <button className="primary" onClick={load} disabled={busy}><RefreshCw/> Refresh</button>
      </div>
    </div>
    <div className="stats">
      <div className="stat"><span><Users/></span><small>UNIQUE PARTICIPANTS</small><strong>{people.length}</strong></div>
      <div className="stat"><span><Users/></span><small>CONFIRMED REGISTRATIONS</small><strong>{registrations.length}</strong></div>
    </div>
    <section className="panel">
      <div className="panelhead">
        <div><label className="eyebrow">PARTICIPANT LOOKUP</label><h2>People</h2><p>Search by name, phone, email, register number, college, event or reference.</p></div>
      </div>
      <div className="filters"><div className="search"><Search/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search participants…"/></div></div>
      {error&&<div className="error">{error}</div>}
      <div className="tablewrap">
        <table>
          <thead><tr><th>PARTICIPANT</th><th>CONTACT</th><th>COLLEGE</th><th>ASSIGNED EVENT REGISTRATIONS</th><th>REFERENCES</th></tr></thead>
          <tbody>
            {busy?<tr><td colSpan={5} className="empty">Loading participants…</td></tr>:people.length?people.map(person=><tr key={person.id}>
              <td><b>{person.name}</b><small>{person.registerNumber||"Register number not provided"}</small></td>
              <td>{person.mobile}<small>{person.email}</small></td>
              <td>{person.college}</td>
              <td>{person.events.join(", ")}</td>
              <td><b className="ref">{person.references.join(", ")}</b></td>
            </tr>):<tr><td colSpan={5} className="empty">{error?"Unable to load participants.":"No participants found in your assigned events."}</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="panelhead"><small>All pages are retrieved from the authenticated registrations API. Event coordinators cannot query registrations outside their assigned events.</small></p>
    </section>
  </AdminShell>;
}
