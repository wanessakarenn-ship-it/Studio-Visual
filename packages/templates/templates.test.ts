import {describe,it,expect} from 'vitest';
import {createTemplate,templates} from './index';
import {DocumentSchema} from '../schema/v2';
import {renderStaticDocument} from '../renderer/v2/ssr';
describe('original page templates',()=>{for(const t of templates)it(t.id+' validates and renders',()=>{let n=0;const uid=()=> 'b5100800-0000-4000-8000-'+String(++n).padStart(12,'0');const d=createTemplate(t.id,uid);expect(DocumentSchema.safeParse(d).success).toBe(true);expect(Object.values(d.nodes).filter(n=>n.type==='heading'&&n.props.level===1)).toHaveLength(1);expect(renderStaticDocument(d)).toContain(t.headline);expect(d.nodes[d.rootId].children).toHaveLength(4);});});
