"use client";

import {useEffect,useMemo,useState,type FormEvent} from "react";
import Link from "next/link";
import {ArrowLeft,CheckCircle2,LoaderCircle,Plus,Trash2,UserPlus,Users,ClipboardCheck} from "lucide-react";
import {AdminShell,adminApi} from "@/components/admin-shell";

type EventOption={slug:string;name:string;category:string;minTeam:number;maxTeam:number;teamSize:string};
type Member={name:string;mobile:string;email:string;registerNumber:string};
type Source="manual"|"onsite";
const blankMember=():Member=>({name:"",mobile:"",email:"",registerNumber:""});

export default function NewRegistrationPage(){
  const [events,setEvents]=useState<EventOption[]>([]);
  const [eventSlug,setEventSlug]=useState("");
  const [source,setSource]=useState<Source>("manual");
  const [college,setCollege]=useState("");
  const [city,setCity]=useState("");
  const [department,setDepartment]=useState("");
  const [note,setNote]=useState("");
  const [members,setMembers]=useState<Member[]>([blankMember()]);
  const [busy,setBusy]=useState(false);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [success,setSuccess]=useState<{reference:string;eventName:string;teamSize:number}|null>(null);

  const selectedEvent=useMemo(()=>events.find(event=>event.slug===eventSlug),[events,eventSlug]);

  useEffect(()=>{
    adminApi("admin/registrations/manual").then(data=>{
      const options:EventOption[]=data.events??[];
      setEvents(options);
      if(options.length){
        setEventSlug(options[0].slug);
        const first=options[0];
        setMembers(Array.from({length:first.minTeam},blankMember));
      }
    }).catch(caught=>setError(caught instanceof Error?caught.message:"Unable to load events.")).finally(()=>setLoading(false));
  },[]);

  function changeEvent(slug:string){
    setEventSlug(slug);
    const event=events.find(item=>item.slug===slug);
    if(event){
      setMembers(current=>Array.from({length:Math.min(event.maxTeam,Math.max(event.minTeam,current.length))},(_,index)=>current[index]??blankMember()));
    }
    setSuccess(null);
    setError("");
  }

  function updateMember(index:number,key:keyof Member,value:string){
    setMembers(current=>current.map((member,i)=>i===index?{...member,[key]:value}:member));
  }

  function addMember(){
    if(!selectedEvent||members.length>=selectedEvent.maxTeam)return;
    setMembers(current=>[...current,blankMember()]);
  }

  function removeMember(index:number){
    if(!selectedEvent||members.length<=selectedEvent.minTeam)return;
    setMembers(current=>current.filter((_,i)=>i!==index));
  }

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!selectedEvent)return;
    setBusy(true);setError("");setSuccess(null);
    try{
      const data=await adminApi("admin/registrations/manual",{method:"POST",body:JSON.stringify({
        eventSlug,source,college,city,department,note,members
      })});
      setSuccess(data.registration);
    }catch(caught){
      setError(caught instanceof Error?caught.message:"Unable to create registration.");
    }finally{
      setBusy(false);
    }
  }

  return <AdminShell title="New registration">
    <div className="welcome">
      <div>
        <label className="eyebrow">REGISTRATION DESK / ADMIN ENTRY</label>
        <h1>New <em>registration.</em></h1>
        <p>Create a team entry when the participant cannot use the public registration flow.</p>
      </div>
      <Link className="secondary" href="/registrations"><ArrowLeft size={16}/> All registrations</Link>
    </div>

    <div className="source-switch" role="group" aria-label="Registration type">
      <button type="button" className={source==="manual"?"source-option selected":"source-option"} onClick={()=>{setSource("manual");setSuccess(null);}}>
        <ClipboardCheck/><span><b>Manual registration</b><small>Admin-entered registration</small></span>
      </button>
      <button type="button" className={source==="onsite"?"source-option selected":"source-option"} onClick={()=>{setSource("onsite");setSuccess(null);}}>
        <UserPlus/><span><b>On-spot registration</b><small>Walk-in participant at the venue</small></span>
      </button>
    </div>

    {source==="onsite"&&<div className="onsite-note"><b>ON-SPOT DESK ACTIVE</b><span>This entry is recorded as an on-site registration. It can be created even when public online registration is closed. This records event registration, not attendance/check-in.</span></div>}
    {error&&<div className="error">{error}</div>}
    {success&&<div className="notice success-registration"><CheckCircle2/><div><b>{source==="onsite"?"On-spot registration completed":"Manual registration completed"}</b><span>{success.reference} · {success.eventName} · {success.teamSize} participant(s)</span><small>The registration is confirmed and now appears in the registrations list.</small></div><button type="button" className="secondary" onClick={()=>{setSuccess(null);setMembers(Array.from({length:selectedEvent?.minTeam??1},blankMember));}}>Add another</button></div>}

    <form className="manual-form" onSubmit={submit}>
      <section className="panel">
        <div className="panelhead"><div><label className="eyebrow">01 / EVENT</label><h2>Choose an event</h2><p>Public registration availability does not block an authorised admin entry.</p></div></div>
        {loading?<div className="empty"><LoaderCircle className="spin"/> Loading events…</div>:<div className="manual-grid">
          <label className="form-field wide">EVENT<select required value={eventSlug} onChange={event=>changeEvent(event.target.value)}><option value="">Select an event</option>{events.map(item=><option key={item.slug} value={item.slug}>{item.name} · {item.category}</option>)}</select></label>
          {selectedEvent&&<div className="event-rule"><b>{selectedEvent.teamSize}</b><small>Allowed team size: {selectedEvent.minTeam}–{selectedEvent.maxTeam} participant(s)</small></div>}
        </div>}
      </section>

      <section className="panel">
        <div className="panelhead"><div><label className="eyebrow">02 / INSTITUTION</label><h2>College details</h2><p>These details describe the team registration.</p></div></div>
        <div className="manual-grid">
          <label className="form-field">COLLEGE NAME<input required minLength={2} maxLength={180} value={college} onChange={event=>setCollege(event.target.value)} placeholder="College / institution name"/></label>
          <label className="form-field">CITY<input required minLength={2} maxLength={100} value={city} onChange={event=>setCity(event.target.value)} placeholder="City"/></label>
          <label className="form-field wide">DEPARTMENT<input required minLength={2} maxLength={120} value={department} onChange={event=>setDepartment(event.target.value)} placeholder="Department name"/></label>
        </div>
      </section>

      <section className="panel">
        <div className="panelhead"><div><label className="eyebrow">03 / PARTICIPANTS</label><h2>Team members</h2><p>Each participant needs a unique email and college register number. Mobile numbers may be shared.</p></div><span className="pill">{members.length} / {selectedEvent?.maxTeam??3} MEMBERS</span></div>
        <div className="manual-members">
          {members.map((member,index)=><article className="manual-member" key={index}>
            <div className="manual-member-head"><b><Users size={15}/> PARTICIPANT {index+1}</b>{members.length>(selectedEvent?.minTeam??1)&&<button type="button" className="remove-member" onClick={()=>removeMember(index)}><Trash2 size={14}/> Remove</button>}</div>
            <div className="manual-grid">
              <label className="form-field">FULL NAME<input required minLength={2} maxLength={100} value={member.name} onChange={event=>updateMember(index,"name",event.target.value)} placeholder="Participant name"/></label>
              <label className="form-field">MOBILE NUMBER<input required inputMode="tel" minLength={10} maxLength={20} value={member.mobile} onChange={event=>updateMember(index,"mobile",event.target.value)} placeholder="10-digit mobile number"/></label>
              <label className="form-field">EMAIL ADDRESS<input required type="email" maxLength={254} value={member.email} onChange={event=>updateMember(index,"email",event.target.value)} placeholder="name@example.com"/></label>
              <label className="form-field">COLLEGE REGISTER NUMBER<input required maxLength={60} value={member.registerNumber} onChange={event=>updateMember(index,"registerNumber",event.target.value)} placeholder="Register number"/></label>
            </div>
          </article>)}
        </div>
        <button type="button" className="secondary add-member" onClick={addMember} disabled={!selectedEvent||members.length>=selectedEvent.maxTeam}><Plus size={16}/> Add team member</button>
      </section>

      <section className="panel">
        <div className="panelhead"><div><label className="eyebrow">04 / INTERNAL NOTE</label><h2>Desk note <small>(optional)</small></h2><p>For organiser reference only.</p></div></div>
        <label className="form-field wide">NOTE<textarea rows={3} maxLength={500} value={note} onChange={event=>setNote(event.target.value)} placeholder="Walk-in, payment/approval reference, organiser note…"/></label>
        <div className="manual-submit"><span>By confirming, this team will be registered immediately for the selected event.</span><button className="primary" type="submit" disabled={busy||loading||!selectedEvent}>{busy?<LoaderCircle className="spin"/>:<CheckCircle2/>}{busy?" Saving registration…":source==="onsite"?" Confirm on-spot registration":" Confirm manual registration"}</button></div>
      </section>
    </form>
  </AdminShell>;
}
