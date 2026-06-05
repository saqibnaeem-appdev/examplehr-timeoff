import{r as u,j as e,c as x}from"./iframe-GOu-6h2q.js";import{a as b}from"./format-D6aa3b5R.js";import"./preload-helper-PPVm8Dsz.js";function h({open:a,request:t,employeeName:o,locationName:g,currentBalance:w,isSubmitting:r,onCancel:l,onConfirm:S}){const j=t?.status==="approved"?"deny":"approve",[n,v]=u.useState(j),m=u.useRef(null);if(u.useEffect(()=>{if(!a)return;requestAnimationFrame(()=>m.current?.focus());function s(p){p.key==="Escape"&&!r&&l?.()}return window.addEventListener("keydown",s),()=>window.removeEventListener("keydown",s)},[a,l,r]),!a||!t)return null;function D(s){s.preventDefault();const p=m.current?.value??"";S?.({action:n,reason:p})}return e.jsx("div",{role:"dialog","aria-modal":"true","aria-label":"Revise decision","data-testid":"revise-dialog",className:"fixed inset-0 z-40 grid place-items-center bg-black/40 backdrop-blur-sm p-4",children:e.jsxs("form",{onSubmit:D,className:"w-full max-w-md rounded-xl border border-border bg-card p-5 shadow-xl",children:[e.jsxs("div",{className:"flex items-start justify-between gap-3",children:[e.jsxs("div",{children:[e.jsx("h2",{className:"text-base font-semibold text-foreground",children:"Revise decision"}),e.jsxs("p",{className:"mt-1 text-xs text-muted",children:[o?`${o} · `:"",g?`${g} · `:"",b(t.days)]})]}),e.jsxs("span",{className:x("rounded-full px-2.5 py-0.5 text-[11px] font-medium",t.status==="approved"?"bg-emerald-100 text-emerald-800":"bg-red-100 text-red-800"),children:["Currently ",t.status]})]}),e.jsxs("div",{className:"mt-4 grid grid-cols-2 gap-2 rounded-md bg-accent/30 p-1",children:[e.jsx(y,{id:"approve",active:n==="approve",onClick:()=>v("approve"),children:"Approve"}),e.jsx(y,{id:"deny",active:n==="deny",onClick:()=>v("deny"),children:"Deny"})]}),n==="deny"?e.jsxs("label",{className:"mt-4 flex flex-col gap-1.5 text-xs font-medium text-muted",children:["Reason (shown to the employee)",e.jsx("textarea",{ref:m,rows:3,defaultValue:t.denyReason??"",placeholder:"e.g. Overlaps with release week",className:"rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-foreground/40 focus:outline-none focus:ring-2 focus:ring-foreground/10"})]}):e.jsxs("div",{className:"mt-4 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900",children:[e.jsx("p",{className:"font-medium",children:"Re-approving"}),e.jsx("p",{className:"mt-1 opacity-80",children:t.status==="denied"?`HCM will re-deduct ${b(t.days)} from the live balance (${w??"?"}).`:"No balance change is needed."})]}),e.jsxs("div",{className:"mt-5 flex justify-end gap-2",children:[e.jsx("button",{type:"button",onClick:l,disabled:r,className:"rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent disabled:opacity-60",children:"Cancel"}),e.jsx("button",{type:"submit",disabled:r,className:x("rounded-md px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition disabled:opacity-60",n==="approve"?"bg-emerald-600 hover:bg-emerald-700":"bg-red-600 hover:bg-red-700"),children:r?"Saving…":n==="approve"?"Save as approved":"Save as denied"})]})]})})}function y({active:a,children:t,onClick:o}){return e.jsx("button",{type:"button",onClick:o,className:x("rounded-md px-3 py-1.5 text-xs font-medium transition",a?"bg-card text-foreground shadow-sm ring-1 ring-border":"text-muted hover:text-foreground"),children:t})}h.__docgenInfo={description:`Lets a manager revise a previous decision: flip approved <-> denied
and/or edit the deny reason. The textarea is only relevant when the
resulting decision is "denied".`,methods:[],displayName:"ReviseDialog"};const{fn:f}=__STORYBOOK_MODULE_TEST__,k={title:"Manager/ReviseDialog",component:h,args:{open:!0,employeeName:"Ada Lovelace",locationName:"New York",currentBalance:7,isSubmitting:!1,onCancel:f(),onConfirm:f()}},d={name:"Approved → revise to denied",args:{request:{id:"r1",employeeId:"emp-1",locationId:"nyc",days:3,reason:"Vacation",status:"approved",submittedAt:new Date(Date.now()-5*6e4).toISOString()}}},i={name:"Denied → revise to approved",args:{request:{id:"r2",employeeId:"emp-1",locationId:"nyc",days:3,reason:"Vacation",status:"denied",denyReason:"Stacked with release",submittedAt:new Date(Date.now()-5*6e4).toISOString()}}},c={name:"Saving…",args:{isSubmitting:!0,request:{id:"r3",employeeId:"emp-1",locationId:"nyc",days:3,reason:"Vacation",status:"approved",submittedAt:new Date().toISOString()}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  name: "Approved → revise to denied",
  args: {
    request: {
      id: "r1",
      employeeId: "emp-1",
      locationId: "nyc",
      days: 3,
      reason: "Vacation",
      status: "approved",
      submittedAt: new Date(Date.now() - 5 * 60_000).toISOString()
    }
  }
}`,...d.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  name: "Denied → revise to approved",
  args: {
    request: {
      id: "r2",
      employeeId: "emp-1",
      locationId: "nyc",
      days: 3,
      reason: "Vacation",
      status: "denied",
      denyReason: "Stacked with release",
      submittedAt: new Date(Date.now() - 5 * 60_000).toISOString()
    }
  }
}`,...i.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  name: "Saving…",
  args: {
    isSubmitting: true,
    request: {
      id: "r3",
      employeeId: "emp-1",
      locationId: "nyc",
      days: 3,
      reason: "Vacation",
      status: "approved",
      submittedAt: new Date().toISOString()
    }
  }
}`,...c.parameters?.docs?.source}}};const R=["ApprovedToDeny","DeniedToApprove","Submitting"];export{d as ApprovedToDeny,i as DeniedToApprove,c as Submitting,R as __namedExportsOrder,k as default};
