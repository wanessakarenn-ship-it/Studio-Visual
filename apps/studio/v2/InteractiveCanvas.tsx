import {useLayoutEffect,useRef,useState} from 'react';
import type {StudioDocument} from '../../../packages/schema/v2';
import type {AssetSources} from '../../../packages/renderer/v2/assetSources';
import {renderStaticDocument} from '../../../packages/renderer/v2/ssr';
import type {Shortcut} from './shortcuts';
import type {DropZone} from './drop';
import {buildCanvasHTML,parseCanvasMessage} from './bridge';
import {textPatch} from './textPatch';
type Props={zoom:number;onShortcut:(action:Shortcut)=>void;assets:AssetSources;document:StudioDocument;selectedId:string|null;preview:boolean;width:number;onSelect:(id:string)=>void;onEdit:(id:string,text:string)=>void;onDrop:(id:string,targetId:string,zone:DropZone)=>void};
function makeFrame(document:StudioDocument,assets:AssetSources,preview:boolean){
 const channel=crypto.randomUUID();
 return {channel,document,assets,preview,html:preview?renderStaticDocument(document,assets):buildCanvasHTML(document,channel,assets)};
}
export function InteractiveCanvas({zoom,onShortcut,assets,document,selectedId,preview,width,onSelect,onEdit,onDrop}:Props){
 const frame=useRef<HTMLIFrameElement>(null);
 const [payload,setPayload]=useState(()=>makeFrame(document,assets,preview));
 const [readyChannel,setReadyChannel]=useState('');
 const patch=!preview&&!payload.preview&&payload.assets===assets?textPatch(payload.document,document):null;
 if(payload.preview!==preview||payload.assets!==assets||(payload.document!==document&&patch===null)){
  setPayload(makeFrame(document,assets,preview));
 }
 // Track the last delivered snapshot per frame, including undo to its original text.
 const delivered=useRef<{channel:string;document:StudioDocument}|null>(null);
 useLayoutEffect(()=>{
  if(preview)return;
  const send=(kind:string,extra:object)=>frame.current?.contentWindow?.postMessage({channel:payload.channel,kind,...extra},'*');
  const sync=()=>{
   const from=delivered.current?.channel===payload.channel?delivered.current.document:payload.document;
   const changes=textPatch(from,document);
   if(changes===null)return;
   if(changes.length)send('text-patch',{changes});
   delivered.current={channel:payload.channel,document};
   send('selection',{id:selectedId});
  };
  const listener=(event:MessageEvent)=>{if(event.source!==frame.current?.contentWindow||event.origin!=='null')return;const msg=parseCanvasMessage(event.data,payload.channel,document);if(!msg)return;if(msg.kind==='ready'){delivered.current=null;setReadyChannel(payload.channel);sync();}else if(msg.kind==='select')onSelect(msg.id);else if(msg.kind==='edit')onEdit(msg.id,msg.text);else if(msg.kind==='shortcut')onShortcut(msg.action);else onDrop(msg.id,msg.targetId,msg.zone);};
  window.addEventListener('message',listener);if(readyChannel===payload.channel)sync();return()=>window.removeEventListener('message',listener);
 },[document,onSelect,onEdit,onDrop,onShortcut,payload,preview,selectedId,readyChannel]);
 return <div className="scaled-canvas" style={{width:width*zoom,height:760*zoom}}><iframe key={payload.channel} ref={frame} data-bridge-ready={preview?undefined:readyChannel===payload.channel?'true':'false'} title={preview?'Prévia isolada da página':'Canvas de edição'} sandbox={preview?'':'allow-scripts'} srcDoc={payload.html} style={{width,height:760,transform:'scale('+zoom+')',transformOrigin:'top left',margin:0}}/></div>;
}
