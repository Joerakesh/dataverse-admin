"use client";

import {useEffect,useMemo,useState,type FormEvent} from "react";
import {CheckCircle2,KeyRound,Mail,RefreshCw,ShieldCheck,UserPlus,Users} from "lucide-react";
import {AdminShell,adminApi} from "@/components/admin-shell";

type EventItem={id?:string;_id?:string;name:string;slug?:string;category?:string};
type AssignedEvent={_id?:string;id?:string;name?:string;slug?:string};
type Coordinator={_id:string;name:string;email:string;isActive:boolean;createdAt?:string;assignedEventIds:(AssignedEvent|string)[]};

export default function CoordinatorsPage(){
  const [events,setEvents]=useState<EventItem[]>([]);
  const [coordinators,setCoordinators]=useState<Coordinator[]>([]);
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [selectedEventIds,setSelectedEventIds]=useState<string[]>([]);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");

  async function load(){
    setLoading(true);setError("");
    try{
      const data=await adminApi("admin/coordinators");
      setCoordinators(data.coordinators??[]);
      setEvents(data.events??[]);
    }catch(caught){setError(caught instanceof Error?caught.message:"Unable to load coordinators.");}
    finally{setLoading(false);}
  }
  useEffect(()=>{void load();},[]);

  const activeCount=useMemo(()=>coordinators.filter(item=>item.isActive).length,[coordinators]);
  function toggleEvent(id:string){setSelectedEventIds(ids=>ids.includes(id)?ids.filter(item=>item!==id):[...ids,id]);}

  async function createCoordinator(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setSaving(true);setError("");setNotice("");
    try{
      const data=await adminApi("admin/coordinators",{method:"POST",body:JSON.stringify({name,email,password,eventIds:selectedEventIds})});
      setNotice(data.message??"Coordinator account created successfully.");
      setName("");setEmail("");setPassword("");setSelectedEventIds([]);
      await load();
    }catch(caught){setError(caught instanceof Error?caught.message:"Unable to create coordinator.");}
    finally{setSaving(false);}
  }

  return <AdminShell title="Coordinators">
    <div className="welcome">
      <div><label className="eyebrow">ACCESS CONTROL · EVENT STAFF</label><h1>Coordinator <em>management.</em></h1><p>Create coordinator accounts and assign the events they are allowed to manage.</p></div>
      <button className="secondary" onClick={()=>void load()} disabled={loading}><RefreshCw className={loading?"spin":""}/> Refresh</button>
    </div>
    <div className="stats">
      <div className="stat"><span><Users/></span><small>TOTAL COORDINATORS</small><strong>{coordinators.length}</strong></div>
      <div className="stat"><span><ShieldCheck/></span><small>ACTIVE ACCOUNTS</small><strong>{activeCount}</strong></div>
      <div className="stat"><span><CheckCircle2/></span><small>AVAILABLE EVENTS</small><strong>{events.length}</strong></div>
    </div>
    {error&&<div className="error">{error}</div>}
    {notice&&<div className="notice"><CheckCircle2/>{notice}</div>}
    <div className="coordinatorlayout">
      <section className="panel">
        <div className="panelhead"><div><label className="eyebrow">NEW ACCOUNT</label><h2>Create coordinator</h2><p>Each coordinator can view registrations only for assigned events.</p></div><span className="pill">ADMIN ONLY</span></div>
        <form className="coordinatorform" onSubmit={createCoordinator}>
          <label>FULL NAME<input required minLength={2} maxLength={100} value={name} onChange={e=>setName(e.target.value)} placeholder="Coordinator name"/></label>
          <label>LOGIN EMAIL<input required type="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label>
          <label>INITIAL PASSWORD<input required type="password" minLength={8} maxLength={128} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/><small>Share this password securely with the coordinator.</small></label>
          <div className="eventpicker"><div className="pickerhead"><b>ASSIGN EVENTS</b><span>{selectedEventIds.length} selected</span></div>
            {events.length?events.map(event=>{
              const id=event.id??event._id??"";
              return <label className="eventchoice" key={id}><input type="checkbox" checked={selectedEventIds.includes(id)} disabled={!id} onChange={()=>toggleEvent(id)}/><span><b>{event.name}</b><small>{event.category??event.slug??"DATAVERSE event"}</small></span></label>;
            }):<p className="empty">No assignable events found.</p>}
          </div>
          <button className="primary createbutton" type="submit" disabled={saving||loading||!name.trim()||!email.trim()||password.length<8||selectedEventIds.length===0}><UserPlus/>{saving?"Creating account…":"Create coordinator account"}</button>
        </form>
      </section>
      <section className="panel">
        <div className="panelhead"><div><label className="eyebrow">CURRENT ACCESS</label><h2>Existing coordinators</h2><p>Review account status and assigned events.</p></div></div>
        {loading?<div className="empty">Loading coordinator accounts…</div>:coordinators.length?coordinators.map(coordinator=><article className="coordinatorcard" key={coordinator._id}>
          <div className="coordinatoridentity"><span className="avatar">{coordinator.name.split(" ").map(part=>part[0]).slice(0,2).join("")}</span><div><b>{coordinator.name}</b><small><Mail/> {coordinator.email}</small></div><span className={"status "+(coordinator.isActive?"confirmed":"cancelled")}>{coordinator.isActive?"Active":"Disabled"}</span></div>
          <div className="assignedlabel">ASSIGNED EVENTS</div>
          <div className="assignedtags">{coordinator.assignedEventIds.map((event,index)=><span key={typeof event==="string"?event:event._id??event.id??index}>{typeof event==="string"?event:event.name??event.slug??"Assigned event"}</span>)}</div>
        </article>):<div className="empty">No coordinator accounts have been created yet.</div>}
      </section>
    </div>
  </AdminShell>;
}
