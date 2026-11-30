'use client';
import { useId, useState } from 'react';
import { MaterialPalette } from '@/components/MaterialPalette';
import { materialCategories } from '@/data/materialCategories';
import type { MaterialCategory, MaterialOption } from '@/types/configurator';

export function MaterialCatalog({label,materials,selectedId,onChange}:{
  label:string; materials:MaterialOption[]; selectedId:string; onChange:(id:string)=>void;
}){
  const selected=materials.find(material=>material.id===selectedId)!;
  const [browse,setBrowse]=useState({selectionId:selectedId,category:selected.category!,collection:selected.collection!});
  // External reset, loading saved state, and choosing a sample reveal its own collection.
  // Browsing alone never changes the house's material.
  const current=browse.selectionId===selectedId?browse:{
    selectionId:selectedId,category:selected.category!,collection:selected.collection!,
  };
  const categoryMaterials=materials.filter(material=>material.category===current.category);
  const collections=Array.from(new Map(categoryMaterials.map(material=>[material.collection!,material.collectionName!])).entries());
  const samples=categoryMaterials.filter(material=>material.collection===current.collection);
  const collectionId=useId();
  function browseCategory(category:MaterialCategory){
    const first=materials.find(material=>material.category===category)!;
    const collection=selected.category===category?selected.collection!:first.collection!;
    setBrowse({selectionId:selectedId,category,collection});
  }
  return <div className="material-catalog">
    <div className="material-categories" role="group" aria-label={label+' – materiál'}>
      {materialCategories.map(category=><button type="button" key={category.id}
        aria-pressed={current.category===category.id} onClick={()=>browseCategory(category.id)}>
        {category.name}{current.category===category.id && <span aria-hidden="true"> ✓</span>}
      </button>)}
    </div>
    <div className="collection-picker">
      <label htmlFor={collectionId}>Kolekce dekorů</label>
      <select id={collectionId} aria-label={label+' – kolekce'} value={current.collection}
        onChange={event=>setBrowse({...current,collection:event.target.value})}>
        {collections.map(([id,name])=><option value={id} key={id}>{name}</option>)}
      </select>
      <span className="catalog-count">{samples.length} {samples.length===1?'vzorek':samples.length<5?'vzorky':'vzorků'}</span>
    </div>
    <div className="catalog-samples">
      <MaterialPalette label={label} materials={samples} selectedId={selectedId} onChange={onChange}/>
    </div>
  </div>;
}
