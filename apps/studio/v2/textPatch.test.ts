import {describe,it,expect} from 'vitest';
import {DocumentSchema} from '../../../packages/schema/v2';
import fixture from '../../../packages/schema/v2/fixtures/golden-page.json';
import {textPatch} from './textPatch';
import {updateProps,updateStyles} from '../../../packages/editor-core';
const doc=DocumentSchema.parse(fixture);
const h=Object.values(doc.nodes).find(n=>n.type==='heading')!;
describe('incremental canvas text',()=>{
 it('patches and reverses a heading without HTML interpretation',()=>{const text='<img src=x onerror=alert(1)>';const r=updateProps(doc,h.id,{text});if(!r.ok)throw Error(r.error);expect(textPatch(doc,r.document)).toEqual([{id:h.id,text}]);expect(textPatch(r.document,doc)).toEqual([{id:h.id,text:(h.props as {text:string}).text}]);});
 it('falls back for style and metadata changes',()=>{const r=updateStyles(doc,h.id,'base',{color:'#123456'});if(!r.ok)throw Error(r.error);expect(textPatch(doc,r.document)).toBeNull();expect(textPatch(doc,{...doc,title:'Different'})).toBeNull();});
 it('falls back for changed node sets',()=>{const nodes={...doc.nodes};delete nodes[h.id];expect(textPatch(doc,{...doc,nodes})).toBeNull();});
 it('does nothing for identical snapshots',()=>expect(textPatch(doc,doc)).toEqual([]));
});
