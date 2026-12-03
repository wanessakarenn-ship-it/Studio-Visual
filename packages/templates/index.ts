import {DocumentSchema,type StudioDocument,type StudioNode} from '../schema/v2';
import {createBlock,type BlockId} from '../blocks';
export const templates=[
 {id:'consultoria',name:'Consultoria estratégica',category:'Serviços',headline:'Estratégia que transforma negócios.',description:'Apresente sua especialidade e facilite o primeiro contato.',accent:'#4d427d',background:'#f0edf7',blocks:['hero-centered','benefits-grid','cta-banner','footer-simple']},
 {id:'portfolio',name:'Portfólio editorial',category:'Portfólio',headline:'Ideias, projetos e experiências.',description:'Apresente seu trabalho com clareza e personalidade.',accent:'#395a52',background:'#edf3ef',blocks:['hero-split','benefits-grid','cta-banner','footer-simple']},
 {id:'saas',name:'Produto digital',category:'Tecnologia',headline:'Simplifique o seu próximo desafio.',description:'Uma experiência para apresentar soluções digitais.',accent:'#4e50aa',background:'#eae9fb',blocks:['hero-centered','benefits-grid','cta-banner','footer-simple']},
 {id:'evento',name:'Evento e lançamento',category:'Eventos',headline:'Uma experiência para novas ideias.',description:'Apresente o evento, seus diferenciais e próximos passos.',accent:'#935339',background:'#f9ede3',blocks:['hero-split','benefits-grid','cta-banner','footer-simple']}
] as const;
export type TemplateId=typeof templates[number]['id'];
export function createTemplate(id:TemplateId,uid:()=>string):StudioDocument{
 const spec=templates.find(t=>t.id===id);if(!spec)throw Error('Unknown template');
 const documentId=uid(),rootId=uid(),nodes:Record<string,StudioNode>={},children:string[]=[];
 for(const [index,block] of spec.blocks.entries()){
  const sub=createBlock(block as BlockId,uid,index!==0);children.push(sub.rootId);
  for(const n of Object.values(sub.nodes)){
   if(n.id===rootId||Object.hasOwn(nodes,n.id))throw Error('Duplicate ID');
   const base={...n.styles.base};
   if(n.type==='button')base.backgroundColor=spec.accent;
   if(index===0&&n.type==='section')base.backgroundColor=spec.background;
   let changed:StudioNode={...n,styles:{...n.styles,base}};
   if(index===0&&n.type==='heading'&&n.props.level===1)changed={...n,styles:changed.styles,props:{...n.props,text:spec.headline}};
   if(index===0&&n.type==='text')changed={...n,styles:changed.styles,props:{text:spec.description}};
   nodes[n.id]=changed;
  }
 }
 nodes[rootId]={id:rootId,type:'root',name:'Página',props:{},children,styles:{base:{}},flags:{hidden:false,locked:false}};
 return DocumentSchema.parse({schemaVersion:2,id:documentId,title:spec.name,rootId,nodes,tokens:{color:{},space:{},radius:{},fontSize:{}},metadata:{language:'pt-BR',description:spec.description}});
}
