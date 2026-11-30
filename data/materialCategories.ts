import type { MaterialCategory, MaterialOption } from '@/types/configurator';
export const materialCategories: {id:MaterialCategory;name:string}[]=[
  {id:'plastic',name:'Plast'}, {id:'wood',name:'Dřevo'}, {id:'aluminium',name:'Hliník'},
];
export function materialLabel(material:MaterialOption){
  if(!material.sourceFile) return material.name;
  const category=materialCategories.find(category=>category.id===material.category)?.name;
  return [category,material.category==='wood'?material.collectionName:undefined,material.name].filter(Boolean).join(' · ');
}
