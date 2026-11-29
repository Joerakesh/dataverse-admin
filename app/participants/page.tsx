"use client";

import {useEffect,useMemo,useState} from "react";
import {Building2,ChevronDown,ChevronUp,Download,Mail,MapPin,Phone,RefreshCw,Search,Users} from "lucide-react";
import {AdminShell,adminApi} from "@/components/admin-shell";

type Member={id:string;name:string;mobile:string;email:string;registerNumber?:string};
type Contact={name:string;mobile:string;email:string}|null;
type Registration={
  id:string;
  reference:string;
  eventName:string;
  eventSlug:string;
  college:string;
  city:string;
  department:string;
  teamSize:number;
  status:string;
  createdAt:string;
  contact:Contact;
  members:Member[];
};

export default function ParticipantsPage(){
  const [registrations,setRegistrations]=useState<Registration[]>([]);
  const [query,setQuery]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [expanded,setExpanded]=useState<string>("");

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
      setError(caught instanceof Error?caught.message:"Unable to load teams");
    }finally{
      setBusy(false);
    }
  }

  useEffect(()=>{void load();},[]);

  const teams=useMemo(()=>{
    const term=query.trim().toLowerCase();
    return registrations.filter(team=>[
      team.reference,team.eventName,team.college,team.city,team.department,
      team.contact?.name??"",team.contact?.mobile??"",team.contact?.email??"",
      ...team.members.flatMap(member=>[member.name,member.mobile,member.email,member.registerNumber??""])
    ].join(" ").toLowerCase().includes(term));
  },[registrations,query]);

  const participantCount=useMemo(()=>new Set(registrations.flatMap(team=>team.members.map(member=>member.mobile||member.id))).size,[registrations]);

  function exportCsv(){
    const rows=[
      ["Registration reference","Event","College","City","Department","Team size","Registered at","Contact person","Contact mobile","Contact email","Member name","Member mobile","Member email","Register number"],
      ...teams.flatMap(team=>team.members.map(member=>[
        team.reference,team.eventName,team.college,team.city,team.department,
        String(team.teamSize),new Date(team.createdAt).toLocaleString("en-IN"),
        team.contact?.name??"",team.contact?.mobile??"",team.contact?.email??"",
        member.name,member.mobile,member.email,member.registerNumber??""
      ]))
    ];
    const csv=rows.map(row=>row.map(value=>'"'+String(value).replace(/"/g,'""')+'"').join(",")).join("\\r\\n");
    const anchor=document.createElement("a");
    anchor.href=URL.createObjectURL(new Blob(["\\uFEFF"+csv],{type:"text/csv"}));
    anchor.download="dataverse-coordinator-teams.csv";
    anchor.click();
    URL.revokeObjectURL(anchor.href);
  }

  return <AdminShell title="Participants">
    <div className="welcome">
      <div>
        <label className="eyebrow">CONFIRMED REGISTRATIONS · TEAM DIRECTORY</label>
        <h1>Teams <em>directory.</em></h1>
        <p>View every team registered for your assigned events, including all member and registration details.</p>
      </div>
      <div className="actions">
        <button className="secondary" onClick={exportCsv} disabled={!teams.length}><Download/> Export CSV</button>
        <button className="primary" onClick={load} disabled={busy}><RefreshCw/> Refresh</button>
      </div>
    </div>
    <div className="stats">
      <div className="stat"><span><Users/></span><small>CONFIRMED TEAMS</small><strong>{registrations.length}</strong></div>
      <div className="stat"><span><Users/></span><small>UNIQUE PARTICIPANTS</small><strong>{participantCount}</strong></div>
      <div className="stat"><span><Building2/></span><small>TEAMS SHOWN</small><strong>{teams.length}</strong></div>
    </div>
    <section className="panel">
      <div className="panelhead">
        <div><label className="eyebrow">TEAM LOOKUP</label><h2>Registered teams</h2><p>Expand any team to see the complete roster and registration information.</p></div>
      </div>
      <div className="filters"><div className="search"><Search/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search team, event, college, member, phone, email…"/></div></div>
      {error&&<div className="error">{error}</div>}
      <div className="tablewrap">
        <table>
          <thead><tr><th>TEAM / REFERENCE</th><th>EVENT</th><th>COLLEGE / LOCATION</th><th>TEAM SIZE</th><th>MEMBERS</th><th>DETAILS</th></tr></thead>
          <tbody>
            {busy?<tr><td colSpan={6} className="empty">Loading team registrations…</td></tr>:teams.length?teams.map(team=><tr key={team.id}>
              <td><b className="ref">{team.reference}</b><small>{new Date(team.createdAt).toLocaleDateString("en-IN")}</small></td>
              <td><b>{team.eventName}</b><small>{team.department||"Department not provided"}</small></td>
              <td><b>{team.college}</b><small>{team.city||"City not provided"}</small></td>
              <td>{team.teamSize}</td>
              <td>{team.members.length} listed</td>
              <td><button className="details" onClick={()=>setExpanded(expanded===team.id?"":team.id)}>{expanded===team.id?"Hide team":"View full team"} {expanded===team.id?<ChevronUp/>:<ChevronDown/>}</button></td>
            </tr>):<tr><td colSpan={6} className="empty">{error?"Unable to load teams.":"No confirmed teams found in your assigned events."}</td></tr>}
          </tbody>
        </table>
      </div>
      {teams.filter(team=>team.id===expanded).map(team=><section key={team.id} className="teamdetails">
        <div className="teamdetailhead">
          <div><label className="eyebrow">FULL REGISTRATION DETAILS</label><h3>{team.eventName}</h3><p className="ref">{team.reference}</p></div>
          <span className="pill">{team.members.length} MEMBERS</span>
        </div>
        <div className="teammeta">
          <div><small>COLLEGE</small><b>{team.college||"Not provided"}</b></div>
          <div><small>CITY</small><b>{team.city||"Not provided"}</b></div>
          <div><small>DEPARTMENT</small><b>{team.department||"Not provided"}</b></div>
          <div><small>REGISTERED ON</small><b>{new Date(team.createdAt).toLocaleString("en-IN")}</b></div>
        </div>
        {team.contact&&<div className="contactbox">
          <b>Registration contact</b>
          <span>{team.contact.name||"Name not provided"}</span>
          <span><Phone/> {team.contact.mobile||"Mobile not provided"}</span>
          <span><Mail/> {team.contact.email||"Email not provided"}</span>
        </div>}
        <h4 className="eyebrow rosterlabel">TEAM MEMBERS ({team.members.length})</h4>
        <div className="membergrid">
          {team.members.map((member,index)=><article className="membercard" key={member.id||index}>
            <div className="membercardtop"><span className="membernumber">{String(index+1).padStart(2,"0")}</span><b>{member.name||"Name not provided"}</b></div>
            <div className="memberfield"><Phone/> {member.mobile||"Mobile not provided"}</div>
            <div className="memberfield"><Mail/> {member.email||"Email not provided"}</div>
            <div className="memberfield"><Building2/> {member.registerNumber||"Register number not provided"}</div>
            {team.contact&&member.mobile===team.contact.mobile&&<span className="contacttag">REGISTRATION CONTACT</span>}
          </article>)}
        </div>
      </section>)}
      <p className="panelhead"><small>Team and member details are retrieved from the authenticated registrations API. Coordinators can only access registrations belonging to their assigned events.</small></p>
    </section>
  </AdminShell>;
}
