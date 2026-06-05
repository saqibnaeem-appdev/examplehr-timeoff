import{r as f,j as e}from"./iframe-GOu-6h2q.js";import"./preload-helper-PPVm8Dsz.js";function x({open:n,onCancel:t,onConfirm:a,request:r,employeeName:m}){const c=f.useRef(null);if(f.useEffect(()=>{if(!n)return;requestAnimationFrame(()=>c.current?.focus());function o(l){l.key==="Escape"&&t?.()}return window.addEventListener("keydown",o),()=>window.removeEventListener("keydown",o)},[n,t]),!n)return null;function y(o){o.preventDefault();const l=c.current?.value??"";a?.(l)}return e.jsx("div",{role:"dialog","aria-modal":"true","aria-label":"Deny request","data-testid":"deny-dialog",className:"fixed inset-0 z-40 grid place-items-center bg-black/40 backdrop-blur-sm p-4",children:e.jsxs("form",{onSubmit:y,className:"w-full max-w-md rounded-xl border border-border bg-card p-5 shadow-xl",children:[e.jsx("h2",{className:"text-base font-semibold text-foreground",children:"Deny this request?"}),e.jsxs("p",{className:"mt-1 text-xs text-muted",children:[m?`${m} requested `:"",r?.days," day",r?.days===1?"":"s",". The held days will be refunded to HCM."]}),e.jsxs("label",{className:"mt-4 flex flex-col gap-1.5 text-xs font-medium text-muted",children:["Reason (optional, shown to the employee)",e.jsx("textarea",{ref:c,rows:3,defaultValue:"",placeholder:"e.g. Overlaps with team release",className:"rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-foreground/40 focus:outline-none focus:ring-2 focus:ring-foreground/10"})]}),e.jsxs("div",{className:"mt-5 flex justify-end gap-2",children:[e.jsx("button",{type:"button",onClick:t,className:"rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent",children:"Cancel"}),e.jsx("button",{type:"submit",className:"rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-red-700",children:"Deny request"})]})]})})}x.__docgenInfo={description:`Tiny accessible deny-dialog. The textarea is uncontrolled so we avoid
any setState-in-effect on open; Escape cancels, focus jumps to the
textarea on mount, and submit forwards the reason to the parent.`,methods:[],displayName:"DenyDialog"};const{fn:u,expect:h,userEvent:p,within:b}=__STORYBOOK_MODULE_TEST__,v={title:"Manager/DenyDialog",component:x,args:{open:!0,request:{id:"req-1",days:3},employeeName:"Ada Lovelace",onCancel:u(),onConfirm:u()}},s={name:"Open"},d={name:"Closed",args:{open:!1}},i={name:"Interaction · deny with reason",args:{onConfirm:u()},play:async({canvasElement:n,args:t})=>{const a=b(n.ownerDocument.body),r=await a.findByPlaceholderText(/Overlaps/i);await p.type(r,"Stacked with launch"),await p.click(a.getByRole("button",{name:/Deny request/i})),await h(t.onConfirm).toHaveBeenCalledWith("Stacked with launch")}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  name: "Open"
}`,...s.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  name: "Closed",
  args: {
    open: false
  }
}`,...d.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  name: "Interaction · deny with reason",
  args: {
    onConfirm: fn()
  },
  play: async ({
    canvasElement,
    args
  }) => {
    const canvas = within(canvasElement.ownerDocument.body);
    const textarea = await canvas.findByPlaceholderText(/Overlaps/i);
    await userEvent.type(textarea, "Stacked with launch");
    await userEvent.click(canvas.getByRole("button", {
      name: /Deny request/i
    }));
    await expect(args.onConfirm).toHaveBeenCalledWith("Stacked with launch");
  }
}`,...i.parameters?.docs?.source}}};const D=["Default","Closed","FillReasonAndConfirm"];export{d as Closed,s as Default,i as FillReasonAndConfirm,D as __namedExportsOrder,v as default};
