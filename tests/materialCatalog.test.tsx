import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import Home from '@/app/page';
import { importedMaterials } from '@/data/importedMaterials';
import { windowMaterials } from '@/data/windowMaterials';
import { doorMaterials } from '@/data/doorMaterials';
import { defaultConfiguration } from '@/data/houses';
import { STORAGE_KEY, validateConfiguration } from '@/hooks/useHouseConfiguration';
import { legacyMaterialIds } from '@/data/legacyMaterials';
import { MaterialCatalog } from '@/components/MaterialCatalog';

const wood=importedMaterials.find(material=>material.collection==='wood-oak' && material.name==='Wenge')!;
const aluminium=importedMaterials.find(material=>material.collection==='aluminium-standard' && material.name==='RAL 7016')!;
describe('Nahrané dekory a jejich kolekce',()=>{
  it('nabízí pouze nahrané vzorky a dva zbývající pohledy',async()=>{
    expect(windowMaterials.map(material=>material.id)).toEqual(importedMaterials.map(material=>material.id));
    expect(doorMaterials.map(material=>material.id)).toEqual(importedMaterials.map(material=>material.id));
    render(<Home/>);const user=userEvent.setup();
    for(const name of [/Dům Lina/,/Bungalov Aria/,/Vila Vista/]){
      await user.click(screen.getByRole('button',{name}));
      expect(within(screen.getByRole('group',{name:'Pohled na dům'})).getAllByRole('button')).toHaveLength(2);
      expect(screen.queryByRole('button',{name:'Detail okna'})).not.toBeInTheDocument();
      expect(screen.queryByRole('option',{name:'Původní vzorník'})).not.toBeInTheDocument();
    }
  });
  it('převede všechny staré vzorky i odstraněný detail a zachová fasádu, střechu a dům',()=>{
    for(const [oldId,newId] of Object.entries(legacyMaterialIds)){
      const configuration=validateConfiguration({...defaultConfiguration,houseId:'vista',windowMaterialId:oldId,doorMaterialId:oldId,facadeColorId:'white',roofColorId:'black',activeView:'window-detail'});
      expect(importedMaterials.some(material=>material.id===newId)).toBe(true);
      expect(configuration).toMatchObject({houseId:'vista',windowMaterialId:newId,portalMaterialId:newId,doorMaterialId:newId,facadeColorId:'white',roofColorId:'black',activeView:'full'});
    }
    localStorage.setItem(STORAGE_KEY,JSON.stringify({...defaultConfiguration,windowMaterialId:'golden-oak',doorMaterialId:'anthracite',activeView:'window-detail'}));
    render(<Home/>);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual(defaultConfiguration);
    expect(screen.getByRole('button',{name:'Celý dům'})).toHaveAttribute('aria-pressed','true');
  });
  it('zahrne každý dodaný WebP přesně jednou a zachová původní obrazová data',()=>{
    const sourceRoot=path.resolve('Dekory');
    const files=readdirSync(sourceRoot,{recursive:true}).filter(file=>String(file).endsWith('.webp'));
    expect(importedMaterials).toHaveLength(files.length);
    expect(new Set(importedMaterials.map(material=>material.id)).size).toBe(files.length);
    expect(new Set(importedMaterials.map(material=>material.sourceFile)).size).toBe(files.length);
    for(const material of importedMaterials){
      expect(windowMaterials.some(option=>option.id===material.id)).toBe(true);
      expect(doorMaterials.some(option=>option.id===material.id)).toBe(true);
      const hash=(file:string)=>createHash('sha256').update(readFileSync(file)).digest('hex');
      expect(hash(path.join('public',material.textureUrl!))).toBe(hash(path.join(sourceRoot,material.sourceFile!)));
      expect(material.textureMode).toBe('original');
    }
  });
  it('umožní projít každou kolekci i kategorii, aniž změní materiál domu',async()=>{
    const onChange=vi.fn(); const user=userEvent.setup();
    render(<MaterialCatalog label="Okna" materials={windowMaterials} selectedId={defaultConfiguration.windowMaterialId} onChange={onChange}/>);
    for(const [category,label] of [['plastic','Plast'],['wood','Dřevo'],['aluminium','Hliník']]){
      await user.click(within(screen.getByRole('group',{name:'Okna – materiál'})).getByRole('button',{name:label}));
      const collectionIds=[...new Set(importedMaterials.filter(material=>material.category===category).map(material=>material.collection!))];
      for(const id of collectionIds){
        await user.selectOptions(screen.getByRole('combobox',{name:'Okna – kolekce'}),id);
        const palette=within(screen.getByRole('group',{name:'Okna'}));
        expect(palette.getAllByRole('button')).toHaveLength(importedMaterials.filter(material=>material.collection===id).length);
        for(const material of importedMaterials.filter(material=>material.collection===id)) expect(palette.getByRole('button',{name:material.name})).toBeVisible();
      }
    }
    expect(onChange).not.toHaveBeenCalled();
  });
  it('použije skutečnou texturu na okna i portál, dveře nastaví nezávisle a obnoví volby po načtení',async()=>{
    const user=userEvent.setup();const {unmount}=render(<Home/>);
    await user.click(within(screen.getByRole('group',{name:'Okna a posuvný portál – materiál'})).getByRole('button',{name:'Dřevo'}));
    await user.click(within(screen.getByRole('group',{name:'Okna a posuvný portál'})).getByRole('button',{name:wood.name}));
    const frame=screen.getByTestId('living-window-frame');
    const patternId=frame.getAttribute('fill')!.slice(5,-1);
    expect(document.getElementById(patternId)?.querySelector('image')).toHaveAttribute('href',wood.textureUrl);
    expect(screen.getByTestId('sliding-portal-frame').getAttribute('fill')).toMatch(/-portal\)$/);
    await user.click(within(screen.getByRole('group',{name:'Vchodové dveře – materiál'})).getByRole('button',{name:'Hliník'}));
    await user.click(within(screen.getByRole('group',{name:'Vchodové dveře'})).getByRole('button',{name:aluminium.name}));
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toMatchObject({windowMaterialId:wood.id,portalMaterialId:wood.id,doorMaterialId:aluminium.id});
    unmount();render(<Home/>);
    expect(screen.getByRole('combobox',{name:'Okna a posuvný portál – kolekce'})).toHaveValue('wood-oak');
    expect(screen.getByRole('combobox',{name:'Vchodové dveře – kolekce'})).toHaveValue('aluminium-standard');
    expect(within(screen.getByRole('group',{name:'Vchodové dveře'})).getByRole('button',{name:aluminium.name})).toHaveAttribute('aria-pressed','true');
    expect(screen.getByLabelText('Souhrn konfigurace')).toHaveTextContent('Dřevo · Dub · Wenge');
    await user.click(screen.getByRole('button',{name:'Obnovit výchozí nastavení'}));
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual(defaultConfiguration);
    expect(screen.getByRole('combobox',{name:'Okna a posuvný portál – kolekce'})).toHaveValue('plastic-standard');
  });
  it('lze vybrat kategorii a vzorek klávesnicí',async()=>{
    const onChange=vi.fn();const user=userEvent.setup();
    render(<MaterialCatalog label="Dveře" materials={doorMaterials} selectedId={defaultConfiguration.doorMaterialId} onChange={onChange}/>);
    screen.getByRole('button',{name:'Dřevo'}).focus();await user.keyboard('{Enter}');
    screen.getByRole('button',{name:wood.name}).focus();await user.keyboard(' ');
    expect(onChange).toHaveBeenCalledWith(wood.id);
  });
});
