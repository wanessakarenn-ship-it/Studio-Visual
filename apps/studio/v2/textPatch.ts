import type {StudioDocument} from '../../../packages/schema/v2';
export type TextPatch={id:string;text:string};
// Only validated immutable snapshots; any non-text change requires a new frame.
export function textPatch(before:StudioDocument,after:StudioDocument):TextPatch[]|null{
 if(before===after)return [];
 const {nodes:a,...metaA}=before,{nodes:b,...metaB}=after;
 if(JSON.stringify(metaA)!==JSON.stringify(metaB)||Object.keys(a).length!==Object.keys(b).length)return null;
 const changes:TextPatch[]=[];
 for(const [id,old] of Object.entries(a)){
  const next=b[id];if(!next)return null;if(old===next)continue;
  if((old.type!=='heading'&&old.type!=='text'&&old.type!=='button')||old.type!==next.type)return null;
  const key=old.type==='button'?'label':'text';
  const op=old.props as Record<string,unknown>,np=next.props as Record<string,unknown>;
  const value=np[key];if(typeof value!=='string'||value.length>10000)return null;
  if(JSON.stringify({...old,props:{...op,[key]:value}})!==JSON.stringify(next))return null;
  if(op[key]!==value)changes.push({id,text:value});
 }
 return changes;
}
