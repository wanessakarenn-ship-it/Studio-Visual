import {z} from 'zod';
import {ArticleSchema,type Article} from './index';
const uuid=z.string().uuid();
const date=z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(s=>{const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;});
export const EditorialMetadataSchema=z.object({category:z.string().trim().max(100),tags:z.array(z.string().trim().min(1).max(60)).max(12),scheduledDate:date.or(z.literal(''))}).strict();
export const RevisionSchema=z.object({id:uuid,createdAt:z.string().datetime(),article:ArticleSchema,metadata:EditorialMetadataSchema}).strict();
export const EditorialSchema=z.record(uuid,z.object({metadata:EditorialMetadataSchema,revisions:z.array(RevisionSchema).max(12)}).strict()).superRefine((records,ctx)=>{if(Object.keys(records).length>200)ctx.addIssue({code:'custom',message:'Limite de registros editoriais'});for(const [id,r] of Object.entries(records)){if(r.revisions.some(v=>v.article.id!==id)||new Set(r.revisions.map(v=>v.id)).size!==r.revisions.length)ctx.addIssue({code:'custom',message:'Histórico incompatível',path:[id]});}});
export type EditorialMetadata=z.infer<typeof EditorialMetadataSchema>;
export type EditorialStore=z.infer<typeof EditorialSchema>;
export const emptyMetadata:EditorialMetadata={category:'',tags:[],scheduledDate:''};
export function checkpoint(store:EditorialStore,article:Article,id:string,createdAt:string):EditorialStore{
 const record=store[article.id]??{metadata:emptyMetadata,revisions:[]};
 const revision=RevisionSchema.parse({id,createdAt,article,metadata:record.metadata});
 return EditorialSchema.parse({...store,[article.id]:{...record,revisions:[revision,...record.revisions].slice(0,12)}});
}
export function restoreRevision(store:EditorialStore,article:Article,revisionId:string,backupId:string,now:string){
 const record=store[article.id],revision=record?.revisions.find(r=>r.id===revisionId);
 if(!revision)throw Error('Revisão inexistente');
 const saved=checkpoint(store,article,backupId,now);
 return {article:ArticleSchema.parse({...revision.article,status:'draft',updatedAt:now}),store:EditorialSchema.parse({...saved,[article.id]:{...saved[article.id],metadata:revision.metadata}})};
}
export function scheduledArticles(articles:Article[],store:EditorialStore,month:string){
 return articles.filter(a=>store[a.id]?.metadata.scheduledDate.startsWith(month+'-')).sort((a,b)=>store[a.id].metadata.scheduledDate.localeCompare(store[b.id].metadata.scheduledDate)||a.title.localeCompare(b.title));
}
export function aioChecklist(a:Article){
 return [{name:'Resposta introdutória',passed:a.body.split(/\r?\n/).some(s=>s.trim().length>=60&&!s.startsWith('#')),evidence:'Presença de parágrafo desenvolvido; não verifica resposta factual.'},{name:'Estrutura em seções',passed:/^## .+/m.test(a.body),evidence:'Subtítulos explícitos.'},{name:'Autoria e referências',passed:!!a.author.trim()&&a.sources.length>0,evidence:'Declarações fornecidas pelo editor, não verificadas externamente.'}];
}
