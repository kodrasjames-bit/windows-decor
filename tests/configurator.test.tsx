import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Home from '@/app/page';
import { STORAGE_KEY, useHouseConfiguration } from '@/hooks/useHouseConfiguration';
import { defaultConfiguration, houses } from '@/data/houses';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import { HouseVisualizer } from '@/components/HouseVisualizer';
import { windowMaterials } from '@/data/windowMaterials';
function frameTexture(testId:string){
  const patternId=screen.getByTestId(testId).getAttribute('fill')!.slice(5,-1);
  return document.getElementById(patternId)?.querySelector('image')?.getAttribute('href');
}
function expectTexture(testId:string,id:string){
  expect(frameTexture(testId)).toBe(windowMaterials.find(material=>material.id===id)?.textureUrl);
}
describe('Konfigurátor',()=>{
  beforeEach(()=>localStorage.clear());
  it.each(['medium'] as const)('při změně domu zobrazí ihned uložený pohled %s bez záblesku celého domu',(activeView)=>{
    const configuration={...defaultConfiguration,activeView};
    const {rerender}=render(<HouseVisualizer key={houses[0].id} house={houses[0]} configuration={configuration}/>);
    for(const house of houses){
      rerender(<HouseVisualizer key={house.id} house={house} configuration={{...configuration,houseId:house.id}}/>);
      expect(screen.getByRole('img')).toHaveAttribute('viewBox',house.views[activeView].viewBox.join(' '));
    }
  });
  it('mění dekor dveří Visty, ale zachová nezabarvený boční světlík',async()=>{
    localStorage.setItem(STORAGE_KEY,JSON.stringify({...defaultConfiguration,houseId:'vista'}));
    render(<Home/>); const user=userEvent.setup();
    const glass=screen.getByTestId('vista-entrance-glass');
    const source=glass.getAttribute('href');
    const clip=glass.getAttribute('clip-path');
    for (const name of ['Zlatý dub','Dub tmavý','Ořech']) {
      const previous=frameTexture('vista-entrance');
      await user.click(within(screen.getByRole('group',{name:'Vchodové dveře'})).getByRole('button',{name}));
      expect(frameTexture('vista-entrance')).not.toBe(previous);
      expect(glass).toHaveAttribute('href',source);
      expect(glass).toHaveAttribute('clip-path',clip);
      expect(glass).not.toHaveAttribute('filter');
    }
  });
  it('přidá Vilu Vista, zachová materiály a skryje neviditelnou střechu',async()=>{
    localStorage.setItem(STORAGE_KEY,JSON.stringify({...defaultConfiguration,roofColorId:'brick'}));
    render(<Home/>); const user=userEvent.setup();
    await user.click(screen.getByRole('button',{name:/Vila Vista/}));
    expect(screen.getByTestId('house-photo')).toHaveAttribute('href','/houses/vista-daylight.png');
    expect(screen.queryByRole('group',{name:'Střecha'})).not.toBeInTheDocument();
    expect(screen.getByLabelText('Souhrn konfigurace')).not.toHaveTextContent('Střecha');
    await user.click(within(screen.getByRole('group',{name:'Okna a posuvný portál'})).getByRole('button',{name:'Antracitová šeď'}));
    for(const id of ['vista-left-window','vista-atrium','vista-terrace-windows','vista-terrace-windows-behind-glass','vista-portal']) {
      expectTexture(id,'plastic-standard-105-anthrazitgrau-70-standard');
    }
    await user.click(within(screen.getByRole('group',{name:'Fasáda'})).getByRole('button',{name:'Tmavě šedá'}));
    expect(screen.getByTestId('vista-facade-upper')).toHaveAttribute('fill','#777b79');
    expect(screen.getByTestId('vista-facade-terrace')).toHaveAttribute('fill','#777b79');
    for(const [id,label] of [['medium','Přiblížení'],['full','Celý dům']] as const){
      await user.click(screen.getByRole('button',{name:label}));
      await waitFor(()=>expect(screen.getByRole('img',{name:/Vila Vista/})).toHaveAttribute('viewBox',houses[2].views[id].viewBox.join(' ')));
    }
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toMatchObject({houseId:'vista',windowMaterialId:'plastic-standard-105-anthrazitgrau-70-standard',roofColorId:'brick'});
    await user.click(screen.getByRole('button',{name:/Dům Lina/}));
    expect(within(screen.getByRole('group',{name:'Střecha'})).getByRole('button',{name:'Cihlově červená'})).toHaveAttribute('aria-pressed','true');
  });
  it('načte Vilu Vista z localStorage a obnoví výchozí dům',()=>{
    const saved={...defaultConfiguration,houseId:'vista',activeView:'medium'};
    localStorage.setItem(STORAGE_KEY,JSON.stringify(saved));
    const {result}=renderHook(()=>useHouseConfiguration());
    expect(result.current.configuration).toEqual(saved);
    act(()=>result.current.reset());
    expect(result.current.configuration).toEqual(defaultConfiguration);
  });
  it('hladké pravé podbití přebírá fasádu i při přepnutí barvy',async()=>{
    localStorage.setItem(STORAGE_KEY,JSON.stringify({...defaultConfiguration,houseId:'aria'}));
    render(<Home/>);
    const plane=screen.getByTestId('aria-facade-side-smooth-0');
    expect(plane.querySelector('path')).toHaveAttribute('fill','#e9e1cd');
    const photo=screen.getByTestId('house-photo').getAttribute('href');
    await userEvent.click(within(screen.getByRole('group',{name:'Fasáda'})).getByRole('button',{name:'Tmavě šedá'}));
    expect(plane.querySelector('path')).toHaveAttribute('fill','#777b79');
    expect(screen.getByTestId('house-photo')).toHaveAttribute('href',photo);
  });
  it('přepne dům, zachová materiály a použije jeho vlastní detail',async()=>{
    render(<Home/>); const user=userEvent.setup();
    await user.click(within(screen.getByRole('group',{name:'Okna a posuvný portál'})).getByRole('button',{name:'Antracitová šeď'}));
    await user.click(screen.getByRole('button',{name:/Bungalov Aria/}));
    expect(screen.getByTestId('house-photo')).toHaveAttribute('href','/houses/aria-bungalow.png');
    expect(screen.getByRole('button',{name:/Bungalov Aria/})).toHaveAttribute('aria-pressed','true');
    expectTexture('aria-portal-frame','plastic-standard-105-anthrazitgrau-70-standard');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toMatchObject({houseId:'aria',windowMaterialId:'plastic-standard-105-anthrazitgrau-70-standard'});
    await user.click(screen.getByRole('button',{name:'Přiblížení'}));
    await waitFor(()=>expect(screen.getByRole('img',{name:/Bungalov Aria/})).toHaveAttribute('viewBox',houses[1].views.medium.viewBox.join(' ')));
    await user.click(screen.getByRole('button',{name:/Dům Lina/}));
    expect(screen.getByTestId('house-photo')).toHaveAttribute('href','/houses/lina-photo.png');
    expectTexture('living-window-frame','plastic-standard-105-anthrazitgrau-70-standard');
  });
  it('obnoví bungalov z úložiště a reset vrátí výchozí dům',()=>{
    const saved={...defaultConfiguration,houseId:'aria',activeView:'medium'};
    localStorage.setItem(STORAGE_KEY,JSON.stringify(saved));
    const {result}=renderHook(()=>useHouseConfiguration());
    expect(result.current.configuration).toEqual(saved);
    act(()=>result.current.reset());
    expect(result.current.configuration).toEqual(defaultConfiguration);
  });
  it('hydratuje serverové HTML bez ztráty SVG titulku nebo chyb',async()=>{
    const container=document.createElement('div');
    container.innerHTML=renderToString(<Home/>);document.body.append(container);
    const onRecoverableError=vi.fn();
    let root:ReturnType<typeof hydrateRoot>;
    await act(async()=>{root=hydrateRoot(container,<Home/>,{onRecoverableError});});
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(within(container).getByRole('img',{name:/Dům Lina – Celý dům/})).toHaveAccessibleName('Dům Lina – Celý dům Okna a portál: Zlatý dub. Dveře: Antracitová šeď. Fasáda: Krémová. Střecha: Antracitová.');
    await act(async()=>root.unmount());container.remove();
  });
  it('mění všechna okna i portál, ale nepřebarví sklo ani dveře',async()=>{
    render(<Home/>); const user=userEvent.setup();
    const photo=screen.getByTestId('house-photo');
    const source=photo.getAttribute('href');
    const frameMask=screen.getByTestId('living-window-frame').getAttribute('d');
    const doorFill=screen.getByTestId('entrance-frame').getAttribute('fill');
    await user.click(within(screen.getByRole('group',{name:'Okna a posuvný portál'})).getByRole('button',{name:'Antracitová šeď'}));
    for(const id of ['living-window','small-window','upper-window','sliding-portal']) expectTexture(`${id}-frame`,'plastic-standard-105-anthrazitgrau-70-standard');
    expect(photo).toHaveAttribute('href',source);
    expect(photo).not.toHaveAttribute('filter');
    expect(screen.getByTestId('living-window-frame')).toHaveAttribute('d',frameMask);
    expect(screen.getByTestId('entrance-frame')).toHaveAttribute('fill',doorFill);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toMatchObject({windowMaterialId:'plastic-standard-105-anthrazitgrau-70-standard',portalMaterialId:'plastic-standard-105-anthrazitgrau-70-standard'});
  });
  it('mění obě viditelné části fasády',async()=>{
    render(<Home/>);
    await userEvent.click(within(screen.getByRole('group',{name:'Fasáda'})).getByRole('button',{name:'Béžová'}));
    expect(screen.getByTestId('facade-front')).toHaveAttribute('fill','#cbbca5');
    expect(screen.getByTestId('facade-side')).toHaveAttribute('fill','#cbbca5');
  });
  it('mění střechu',async()=>{
    render(<Home/>);
    await userEvent.click(within(screen.getByRole('group',{name:'Střecha'})).getByRole('button',{name:'Cihlově červená'}));
    expect(screen.getByTestId('roof')).toHaveAttribute('fill','#a35841');
  });
  it('mění dveře nezávisle na rámech',async()=>{
    render(<Home/>);const before=screen.getByTestId('living-window-frame').getAttribute('fill');
    await userEvent.click(within(screen.getByRole('group',{name:'Vchodové dveře'})).getByRole('button',{name:'Ořech'}));
    expectTexture('entrance-frame','plastic-standard-102-nurbaum-21-standard');
    expect(screen.getByTestId('living-window-frame')).toHaveAttribute('fill',before);
  });
  it('přepíná všechny pohledy na stejném SVG a zachovává dekor',async()=>{
    render(<Home/>); const user=userEvent.setup();
    const svg=screen.getByRole('img',{name:/Dům Lina/}); const frame=screen.getByTestId('living-window-frame');
    const fill=frame.getAttribute('fill');
    for(const [id,label] of [['medium','Přiblížení'],['full','Celý dům']] as const){
      await user.click(screen.getByRole('button',{name:label}));
      expect(screen.getByRole('button',{name:label})).toHaveAttribute('aria-pressed','true');
      await waitFor(()=>expect(svg).toHaveAttribute('viewBox',houses[0].views[id].viewBox.join(' ')));
      expect(screen.getByRole('img',{name:/Dům Lina/})).toBe(svg);expect(frame).toHaveAttribute('fill',fill);
    }
  });
  it('obnoví výchozí konfiguraci včetně localStorage',async()=>{
    localStorage.setItem(STORAGE_KEY,JSON.stringify({...defaultConfiguration,windowMaterialId:'plastic-standard-105-anthrazitgrau-70-standard',facadeColorId:'beige',roofColorId:'brick',activeView:'window-detail'}));
    render(<Home/>);
    await userEvent.click(screen.getByRole('button',{name:'Obnovit výchozí nastavení'}));
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual(defaultConfiguration);
    expect(screen.getByRole('button',{name:'Celý dům'})).toHaveAttribute('aria-pressed','true');
  });
  it('načte uloženou konfiguraci po opětovném otevření',()=>{
    const saved={...defaultConfiguration,windowMaterialId:'plastic-standard-102-nurbaum-21-standard',portalMaterialId:'plastic-standard-102-nurbaum-21-standard',facadeColorId:'white',activeView:'medium'};
    localStorage.setItem(STORAGE_KEY,JSON.stringify(saved));
    const {result,unmount}=renderHook(()=>useHouseConfiguration());
    expect(result.current.configuration).toEqual(saved);
    act(()=>result.current.setMaterial('roofColorId','brick'));unmount();
    const second=renderHook(()=>useHouseConfiguration());expect(second.result.current.configuration).toEqual({...saved,roofColorId:'brick'});
  });
  it('opraví poškozená data a neexistující ID',()=>{
    localStorage.setItem(STORAGE_KEY,'{invalid');
    const first=renderHook(()=>useHouseConfiguration());expect(first.result.current.configuration).toEqual(defaultConfiguration);first.unmount();
    localStorage.setItem(STORAGE_KEY,JSON.stringify({houseId:'missing',windowMaterialId:'missing',activeView:'invalid',facadeColorId:'beige'}));
    const second=renderHook(()=>useHouseConfiguration());expect(second.result.current.configuration).toEqual({...defaultConfiguration,facadeColorId:'beige'});
  });
  it('funguje i při zakázaném ukládání',()=>{
    vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new DOMException('Storage blocked');});
    const {result}=renderHook(()=>useHouseConfiguration());
    act(()=>result.current.setMaterial('windowMaterialId','plastic-standard-105-anthrazitgrau-70-standard'));
    expect(result.current.configuration.windowMaterialId).toBe('plastic-standard-105-anthrazitgrau-70-standard');expect(result.current.storageAvailable).toBe(false);
  });
  it('vzorky lze aktivovat klávesnicí',async()=>{
    render(<Home/>);const button=within(screen.getByRole('group',{name:'Fasáda'})).getByRole('button',{name:'Písková'});
    button.focus();await userEvent.keyboard('{Enter}');expect(button).toHaveAttribute('aria-pressed','true');
  });
});

