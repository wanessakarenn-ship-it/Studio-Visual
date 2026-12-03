import {z} from 'zod';
const uuid=z.string().uuid();
export const RemotePayload=z.object({title:z.string().min(1).max(200),slug:z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(150),body:z.string().max(200000),author:z.string().max(200)});
export type RemotePayload=z.infer<typeof RemotePayload>;
const Summary=z.object({id:uuid,title:z.string(),slug:z.string(),status:z.enum(['draft','review','approved'])});
const Detail=Summary.extend({revision_id:uuid,payload:RemotePayload});
const WriteResult=z.object({id:uuid,revision_id:uuid});
export class ApiError extends Error{constructor(public status:number){super(status===409?'Conflito de revisão. Consulte a versão remota antes de reenviar.':status===401?'Sessão inválida ou expirada.':status===403?'Acesso negado.':'Falha na API ('+status+')');}}
export class ContentApi{
 constructor(private organization:string,private token:()=>Promise<string>,private base='/api',private transport:typeof fetch=fetch){uuid.parse(organization);if(!base.startsWith('/')||base.startsWith('//')||base.includes('\\'))throw Error('API deve usar caminho da mesma origem');}
 private async request(path:string,method='GET',body?:unknown){
  const token=await this.token();if(!token||/[\r\n]/.test(token))throw Error('Sessão necessária');
  const response=await this.transport(this.base+'/organizations/'+this.organization+'/articles'+path,{method,headers:{Authorization:'Bearer '+token,...(body===undefined?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',redirect:'error'});
  if(!response.ok)throw new ApiError(response.status);return response.json();
 }
 async list(){return z.array(Summary).max(200).parse(await this.request(''));}
 async get(id:string){return Detail.parse(await this.request('/'+uuid.parse(id)));}
 async create(payload:RemotePayload){return WriteResult.parse(await this.request('','POST',RemotePayload.parse(payload)));}
 async revise(id:string,expectedRevision:string,payload:RemotePayload){return WriteResult.parse(await this.request('/'+uuid.parse(id)+'/revisions','POST',{expected_revision_id:uuid.parse(expectedRevision),article:RemotePayload.parse(payload)}));}
}
