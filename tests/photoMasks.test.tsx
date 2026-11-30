import { describe, expect, it } from 'vitest';
import type { PhotoSurface } from '@/types/configurator';
import { linaPhoto } from '@/data/linaPhoto';
import { ariaPhoto } from '@/data/ariaPhoto';
import { vistaPhoto } from '@/data/vistaPhoto';
import { houses } from '@/data/houses';

// Independent hit test for the M/L/Z polygon masks. Check photographic landmarks,
// not a duplicate of the renderer: these points must never receive material tint.
function covers(path:string,x:number,y:number) {
  let inside=false;
  for(const part of path.split(/Z/i)) {
    const numbers=part.match(/-?\d+(?:\.\d+)?/g)?.map(Number) || [];
    const points=Array.from({length:numbers.length/2},(_,i)=>[numbers[i*2],numbers[i*2+1]]);
    for(let i=0,j=points.length-1;i<points.length;j=i++) {
      const [xi,yi]=points[i], [xj,yj]=points[j];
      if((yi>y)!==(yj>y) && x<(xj-xi)*(y-yi)/(yj-yi)+xi) inside=!inside;
    }
  }
  return inside;
}
function surfaceCovers(surface:PhotoSurface,x:number,y:number) { return covers(surface.path,x,y) && !surface.cutouts?.some(path=>covers(path,x,y)); }
describe('Fotografické okolí a společný formát náhledů',()=>{
  it('všechny pohledy vyplní rámeček 4:3 bez prázdných pásů',()=>{
    for (const house of houses) {
      const scene=house.photo!;
      const [bx,by,bw,bh]=scene.backdrop?.bounds ?? [0,0,scene.width,scene.height];
      for (const view of Object.values(house.views)) {
        const [x,y,w,h]=view.viewBox;
        expect(w/h).toBeCloseTo(4/3);
        expect(x).toBeGreaterThanOrEqual(bx);
        expect(y).toBeGreaterThanOrEqual(by);
        expect(x+w).toBeLessThanOrEqual(bx+bw);
        expect(y+h).toBeLessThanOrEqual(by+bh);
      }
    }
  });
  it('obloha Liny nezasahuje do střechy, okapu, fasády ani otvorů',()=>{
    const sky=linaPhoto.imageInserts!.find(insert=>insert.id==='lina-sky')!;
    const skyCovers=(x:number,y:number)=>covers(sky.path,x,y) && !sky.cutouts?.some(path=>covers(path,x,y));
    for (const [x,y] of [[50,50],[800,100],[1420,580],[30,650]]) expect(skyCovers(x,y)).toBe(true);
    for (const [x,y] of [[500,300],[800,520],[250,400],[600,700],[1200,750],[880,800],[900,920]]) expect(skyCovers(x,y)).toBe(false);
  });
});
describe('Dům Lina – terasa u portálu',()=>{
  it('nahradí starý soklový stín napravo od portálu dlažbou',()=>{
    const terrace=linaPhoto.imageInserts!.find(insert=>insert.id==='lina-terrace')!;
    for (const [x,y] of [[1300,869],[1320,867.5],[1350,866]]) {
      expect(covers(terrace.path,x,y)).toBe(true);
      expect(linaPhoto.surfaces.filter(surface=>surfaceCovers(surface,x,y))).toEqual([]);
    }
  });
  it('vloží oba schody vcelku a ponechá dveře mimo opravu',()=>{
    const steps=linaPhoto.imageInserts!.find(insert=>insert.id==='lina-entrance-steps')!;
    for (const [x,y] of [[850,897],[980,905],[850,928],[1000,934],[865,943]]) {
      expect(covers(steps.path,x,y)).toBe(true);
      expect(linaPhoto.surfaces.filter(surface=>surfaceCovers(surface,x,y))).toEqual([]);
    }
    for (const [x,y] of [[880,875],[924,875],[980,880],[1100,900]]) {
      expect(covers(steps.path,x,y)).toBe(false);
    }
  });
  it('odstraní původní stín konce parapetu z osvětlení omítky',()=>{
    const facade=linaPhoto.surfaces.find(surface=>surface.id==='facade-front')!;
    for (const [x,y] of [[1058,878],[1059,877],[1060,879]]) {
      expect(facade.smoothShading?.some(plane=>covers(plane.path,x,y))).toBe(true);
      expect(surfaceCovers(facade,x,y)).toBe(true);
    }
  });
  it('přebarví světlé krajní hrany fasády a zachová sousední plot',()=>{
    const facades=linaPhoto.surfaces.filter(surface=>surface.material==='facade');
    for (const y of [600,700,800,840]) {
      for (const x of [78,79,1359.5,1360]) {
        expect(facades.some(surface=>surfaceCovers(surface,x,y))).toBe(true);
      }
      for (const x of [76,1362]) {
        expect(facades.some(surface=>surfaceCovers(surface,x,y))).toBe(false);
      }
    }
  });
  it('mění přední trávník bez překrytí terasy a vstupních schodů',()=>{
    const insert=linaPhoto.imageInserts!.find(insert=>insert.id==='lina-lawn')!;
    for (const [x,y] of [[500,1060],[1000,1030],[1400,1000]]) {
      expect(covers(insert.path,x,y)).toBe(true);
    }
    for (const [x,y] of [[900,915],[1200,940],[600,1000],[423,930]]) {
      expect(covers(insert.path,x,y)).toBe(false);
    }
  });
  it('vkládá plot a kameny mimo dům, skla, svod a vstupní schody',()=>{
    const insert=linaPhoto.imageInserts!.find(insert=>insert.id==='lina-garden')!;
    for (const [x,y] of [[40,770],[1400,780],[200,945],[500,945],[750,935]]) {
      expect(covers(insert.path,x,y)).toBe(true);
    }
    for (const [x,y] of [[200,700],[600,700],[1200,800],[423,930],[900,915],[1100,960],[500,300]]) {
      expect(covers(insert.path,x,y)).toBe(false);
    }
  });
  it('nahrazuje celý kamenný parapet včetně konců, ale zachová rám a sklo',()=>{
    const insert=linaPhoto.imageInserts!.find(insert=>insert.id==='lina-portal-flush')!;
    for (const [x,y] of [[1059,884],[1062,877],[1200,873],[1290,870],[1200,880]]) {
      expect(covers(insert.path,x,y)).toBe(true);
      expect(linaPhoto.surfaces.filter(surface=>surfaceCovers(surface,x,y))).toEqual([]);
    }
    for (const [x,y] of [[1100,868],[1275,864],[1160,850],[1200,830],[1057.5,878]]) {
      expect(covers(insert.path,x,y)).toBe(false);
    }
    // The old sill end is replaced with paving; neither a white insert nor
    // facade tint may leave a small rectangular block beside the track.
    const corner=linaPhoto.imageInserts!.find(insert=>insert.id==='lina-portal-paving-corner')!;
    for (const [x,y] of [[1058.5,881],[1059.5,881.5],[1060.5,880.5]]) {
      expect(covers(corner.path,x,y)).toBe(true);
      expect(linaPhoto.surfaces.filter(surface=>surfaceCovers(surface,x,y))).toEqual([]);
    }
    expect(covers(corner.path,1059.5,879)).toBe(false);
    expect(covers(corner.path,1061.5,872)).toBe(false);
    expect(covers(corner.path,1060,875)).toBe(false);
  });
  it('vkládá terasu od prahu do zahrady bez zásahu do skla, rámů nebo dveří',()=>{
    const insert=linaPhoto.imageInserts!.find(insert=>insert.id==='lina-terrace')!;
    // The old plaster strip at (1100,880) is now covered by the terrace.
    // The ground insert also includes the lawn around the rectangular paving.
    for (const [x,y] of [[1100,880],[1200,900],[1200,940],[1400,925],[1200,980],[950,950],[600,1000],[1100,1040]]) {
      expect(covers(insert.path,x,y)).toBe(true);
      expect(linaPhoto.surfaces.filter(surface=>surfaceCovers(surface,x,y))).toEqual([]);
    }
    for (const [x,y] of [[1100,800],[1160,850],[1275,860],[900,880],[980,870],[600,950]]) {
      expect(covers(insert.path,x,y)).toBe(false);
    }
  });
});
describe('Vila Vista – ochrana skel a pevných materiálů',()=>{
  it.each([
    ['obloha',1000,50], ['kámen u vstupu',440,550], ['madlo nahoře',338,558], ['madlo dole',338,640],
    ['levé sklo malého okna',245,320], ['střední sklo malého okna',270,320], ['pravé sklo malého okna',294,320],
    ['levé sklo atria nahoře',550,300], ['střední sklo atria nahoře',670,300], ['pravé sklo atria nahoře',800,300],
    ['levé sklo atria dole',550,600], ['střední sklo atria dole',670,600], ['pravé sklo atria dole',800,600],
    ['čelní sklo portálu',1050,600], ['boční sklo portálu',1250,600], ['posuvné sklo',1400,600],
    ['sklo vedle sloupu nahoře',950,490],
    ['sklo vedle sloupu uprostřed',950,600],
    ['sklo vedle sloupu dole',950,690],
    ['strukturální spoj',1184,600], ['podlaha pod portálem',1400,704], ['terasa',1000,740],
    ['sklo horní terasy',1260,300], ['boční sklo horní terasy',1410,350], ['dřevěný obklad',1360,340],
    ['křeslo na balkoně',1410,430], ['venkovní židle',1550,665], ['zahrada',800,800],
    ['horní okraj bočního skla vstupu',362,465], ['střed bočního skla vstupu',380,570],
    ['dolní okraj bočního skla vstupu',396,680],
  ])('nepřebarví %s',(_,x,y)=>{
    expect(vistaPhoto.surfaces.filter(s=>surfaceCovers(s,Number(x),Number(y)))).toEqual([]);
  });
  it.each([
    ['vista-facade-left',350,300], ['vista-window-reveal',220,320], ['vista-facade-upper',1000,250],
    ['vista-facade-upper',1450,310], ['vista-facade-terrace',1050,440], ['vista-facade-terrace',1550,510],
    ['vista-left-window',253,320], ['vista-atrium',605,300], ['vista-atrium',730,600],
    ['vista-portal',1308,600], ['vista-portal',1470,600], ['vista-entrance',325,600],
    ['vista-portal',939,490], ['vista-portal',939,600], ['vista-portal',939,690],
    ['vista-column',888,490], ['vista-column',905,600], ['vista-column',920,690],
    ['vista-entrance',335,580], ['vista-entrance',322,449],
    ['vista-entrance',356,600], ['vista-entrance',401,600], ['vista-entrance',380,456], ['vista-entrance',380,687],
    ['vista-terrace-windows',1240,290], ['vista-terrace-windows-behind-glass',1240,380],
  ])('obarví pouze správný povrch: %s',(id,x,y)=>{
    expect(vistaPhoto.surfaces.filter(s=>surfaceCovers(s,Number(x),Number(y))).map(s=>s.id)).toEqual([id]);
  });
  it('neobsahuje masku neviditelné střechy',()=>{
    expect(vistaPhoto.surfaces.some(s=>s.material==='roof')).toBe(false);
  });
  it('vkládá otevřené prosklení pouze do atria a čelní části portálu',()=>{
    const insert=vistaPhoto.imageInserts!.find(insert=>insert.id==='vista-open-glazing')!;
    for (const [x,y] of [[530,300],[850,600],[905,600],[970,600],[1170,690]]) expect(covers(insert.path,x,y)).toBe(true);
    for (const [x,y] of [[325,600],[380,600],[1184,600],[1250,600],[950,420],[550,720]]) expect(covers(insert.path,x,y)).toBe(false);
  });
  it('nahrazuje schodiště pouze v atriu a zachovává samostatný sloup i portál',()=>{
    const insert=vistaPhoto.imageInserts!.find(insert=>insert.id==='vista-staircase')!;
    for (const [x,y] of [[550,470],[670,550],[850,680]]) expect(covers(insert.path,x,y)).toBe(true);
    for (const [x,y] of [[905,600],[950,600],[1184,600],[380,600],[550,720]]) expect(covers(insert.path,x,y)).toBe(false);
    expect(vistaPhoto.surfaces.find(surface=>surface.id==='vista-atrium')?.source).toBe(insert.source);
  });
  it('vkládá sloup pouze mezi atrium a portál a přebarvuje jej s fasádou',()=>{
    const insert=vistaPhoto.imageInserts!.find(insert=>insert.id==='vista-column-insert')!;
    for (const [x,y] of [[885,490],[905,600],[932,698],[939,600]]) expect(covers(insert.path,x,y)).toBe(true);
    for (const [x,y] of [[875,600],[950,600],[1184,600],[380,600],[905,720]]) expect(covers(insert.path,x,y)).toBe(false);
    const column=vistaPhoto.surfaces.find(surface=>surface.id==='vista-column')!;
    expect(column.material).toBe('facade');
    expect(column.source).toBe(insert.source);
    expect(vistaPhoto.surfaces.find(surface=>surface.id==='vista-portal')?.source).toBe(insert.source);
  });
  it('vkládá fotografii jen do bočního světlíku, mimo křídlo a kámen',()=>{
    const insert=vistaPhoto.imageInserts!.find(insert=>insert.id==='vista-entrance-glass')!;
    for (const [x,y] of [[361,465],[380,570],[397,681]]) expect(covers(insert.path,x,y)).toBe(true);
    for (const [x,y] of [[325,600],[335,580],[420,600],[500,600]]) expect(covers(insert.path,x,y)).toBe(false);
  });
});
describe('Bungalov Aria – hranice materiálů',()=>{
  it.each([
    ['levé sklo okna',220,575], ['pravé sklo okna',287,575],
    ['levé sklo portálu',740,600], ['pravé sklo portálu',1030,600],
    ['strukturální spoj skel',1121,600], ['boční sklo',1170,620], ['krajní boční sklo',1235,620],
    ['madlo dveří',478,610], ['parapet',220,633], ['trávník',850,930], ['obloha',800,200],
    ['levý květináč',330,690], ['pravý květináč',535,695],
    ['horní plocha levého květináče',330,674], ['horní plocha pravého květináče',540,677.5],
    ['pravý okap u rohu',1190,410], ['pravý okap uprostřed',1270,450], ['konec pravého okapu',1366,502],
    ['sklo u opraveného levého profilu',202,580],
    ['kování nad zámkem',482,607], ['kování pod zámkem',482,617], ['boční závěs dveří',491.7,612],
    ['kámen prahu',400,702], ['horní plocha schodu u květináče',505,707],
    ['sokl pod levým oknem',230,703], ['terasa vlevo od portálu',590,718],
    ['obloha nad hřebenáčem',1000,325], ['komín nad střechou',880,285],
    ['obloha pod koncem podbití',1345,523],
    ['oválný difuzor světla nad dveřmi',435,478],
    ['okap nad opravenou hranou podbití',1300,484],
    ['okap u pravého zakončení',1350,507],
    ['obloha těsně pod podbitím',1345,518],
  ])('zachová původní pixely: %s',(_,x,y)=>{
    expect(ariaPhoto.surfaces.filter(s=>surfaceCovers(s,Number(x),Number(y)))).toEqual([]);
  });
  it.each([
    ['aria-facade-front',590,610], ['aria-facade-side',1300,610],
    ['aria-roof',750,370], ['aria-window-frame',260,575],
    ['aria-portal-frame',861,600], ['aria-portal-frame',1000,479],
    ['aria-portal-frame',1000,724], ['aria-portal-frame',1262,620],
    ['aria-facade-front',650,520], ['aria-facade-front',650,600],
    ['aria-facade-front',650,700], ['aria-portal-frame',654,600],
    ['aria-entrance-frame',450,600],
    ['aria-entrance-frame',426,515], ['aria-entrance-frame',494,600],
    // The lit head and jamb are plaster, not part of the door material.
    ['aria-facade-front',424.5,510], ['aria-facade-front',440,509],
    ['aria-facade-front',480,508], ['aria-facade-front',496.5,525],
    ['aria-facade-front',496.5,600], ['aria-facade-front',496.5,690],
    ['aria-window-frame',195,580], ['aria-window-frame',220,525], ['aria-window-frame',220,625],
    ['aria-window-frame',185,580], ['aria-window-frame',240,518],
    ['aria-facade-front',600,466], ['aria-facade-side',1250,468],
    // Fine foliage opacity is supplied separately by the source-image key;
    // no solid polygon may exclude the wall between the branches anymore.
    ['aria-facade-front',327,650], ['aria-facade-front',535,655],
    ['aria-facade-front',220,635], ['aria-facade-front',307,633],
    ['aria-facade-front',311,688], ['aria-facade-front',320,672.8],
    ['aria-facade-front',511,691], ['aria-facade-front',559,690], ['aria-facade-front',520,676.3],
    ['aria-facade-front',500,702], ['aria-facade-front',390,697],
    ['aria-entrance-frame',488,608], ['aria-roof',1000,336],
    ['aria-facade-front',100,495], ['aria-facade-side',1345,513],
    // The old rectangular lamp cutout exposed white plaster at these corners.
    ['aria-facade-front',430.5,474.5], ['aria-facade-front',439.5,479.5],
    ['aria-facade-front',432,476], ['aria-facade-front',438.5,478.5],
    // Lit plaster lip beneath the gutter, outside the old straight mask edge.
    ['aria-facade-side',1300,487], ['aria-facade-side',1350,510], ['aria-facade-side',1356,513],
  ])('přiřadí povrch právě jednomu materiálu: %s',(id,x,y)=>{
    expect(ariaPhoto.surfaces.filter(s=>surfaceCovers(s,Number(x),Number(y))).map(s=>s.id)).toEqual([id]);
  });
  it.each([[1127.5,450],[1148.5,431]])('podkládá spoj fasád bez průsvitu fotografie (%s, %s)',(x,y)=>{
    expect(ariaPhoto.surfaces.filter(s=>surfaceCovers(s,x,y)).map(s=>s.id)).toEqual(['aria-facade-front','aria-facade-side']);
  });
  it('podkládá vyhlazený levý okraj rámu fasádou',()=>{
    expect(ariaPhoto.surfaces.filter(s=>surfaceCovers(s,651.5,600)).map(s=>s.id)).toEqual(['aria-facade-front','aria-portal-frame']);
  });
});
describe('Fotografické masky',()=>{
  it.each([
    ['levé sklo hlavního okna',570,690], ['pravé sklo hlavního okna',650,690],
    ['sklo těsně pod levou horní lištou',570,623], ['sklo těsně pod pravou horní lištou',648,626],
    ['levý okraj hlavního skla',542,700],
    ['levé sklo portálu',1100,750], ['pravé sklo portálu',1220,750],
    ['sklo při levé hraně portálu bez svislého rámu',1063,750],
    ['sklo těsně pod horním levým profilem portálu',1100,649],
    ['sklo těsně pod horním pravým profilem portálu',1200,653],
    ['levá hrana pravého skla portálu',1171,750],
    ['malé boční okno',155,700], ['horní boční okno',206,430],
    ['sklo dveří',864,750], ['madlo dveří',906,754],
    ['svod',422,750], ['okap',800,517], ['obloha',650,100], ['zahrada',700,1020],
    ['kovový odlesk u pravé hrany svodu',427.5,700], ['tmavý lem svodu',428.5,850],
    ['koleno svodu',437,518], ['parapet malého okna',145,760], ['parapet horního okna',190,507],
    ['levá část hlavního parapetu',550,790], ['pravá část hlavního parapetu',690,787],
    ['dlažba místo parapetu portálu',1200,873],
    ['spodní okraj mimo dekor portálu',1100,874],
    ['odraz u pravého okraje malého okna',168,700],
    ['sklo pod horním profilem malého okna',165,657],
    ['horní okraj dveřního skla',864,672],
    ['kamenná plocha před dveřmi',900,889],
    ['kamenná plocha u pravého ostění dveří',950,886],
    ['obloha mezi konci tašek',1131,350], ['obloha nad hřebenem',600,208],
    ['horní hrana okapu pod krytinou',1200,544],
  ])('chrání oblast: %s',(_,x,y)=>{
    expect(linaPhoto.surfaces.filter(surface=>surfaceCovers(surface,Number(x),Number(y))).map(s=>s.id)).toEqual([]);
  });
  it.each([
    ['facade-front',800,700], ['facade-side',250,700], ['roof',700,360],
    ['living-window-frame',610,680], ['sliding-portal-frame',1160,700], ['entrance-frame',883,750],
    ['living-window-frame',540,608], ['living-window-frame',610,610], ['living-window-frame',680,613],
    ['living-window-frame',689,700], ['living-window-frame',536,700], ['living-window-frame',610,785],
  ])('obsahuje požadovaný povrch: %s',(id,x,y)=>{
    expect(covers(linaPhoto.surfaces.find(surface=>surface.id===id)!.path,Number(x),Number(y))).toBe(true);
  });
  it('přenechává horní a vnější profil pouze dekoru oken, nikoli fasádě',()=>{
    for(const [x,y] of [[540,608],[610,610],[680,613],[689,700],[536,700],[610,785]]) {
      expect(linaPhoto.surfaces.filter(surface=>surfaceCovers(surface,x,y)).map(surface=>surface.id)).toEqual(['living-window-frame']);
    }
  });
  it.each([
    ['špaleta spodního bočního okna',130,700,'facade-side'],
    ['levý profil malého okna',146,700,'small-window-frame'],
    ['horní profil malého okna',150,646,'small-window-frame'],
    ['spodní profil malého okna',153,750,'small-window-frame'],
    ['ostění vpravo od malého okna',171,700,'facade-side'],
    ['omítka nad vstupním schodem',950,875,'facade-front'],
    ['špaleta horního bočního okna',180,430,'facade-side'],
    ['vnitřní okraj levé špalety horního okna',189,430,'facade-side'],
    ['špaleta u spodního levého rohu horního rámu',187,499,'facade-side'],
    ['špaleta u horního levého rohu horního rámu',188,377,'facade-side'],
    ['levý profil horního rámu',193,430,'upper-window-frame'],
    ['křídlo horního okna dříve vyříznuté jako sklo',198,430,'upper-window-frame'],
    ['vnitřní hrana křídla horního okna',200,470,'upper-window-frame'],
    ['středový sloupek portálu bez šedého obdélníku',1160,765,'sliding-portal-frame'],
    ['spodní levý roh rámu portálu',1061.5,872,'sliding-portal-frame'],
    ['ostění za pravým vnějším profilem portálu',1279,750,'facade-front'],
    ['horní vnější rám dveří',860,635,'entrance-frame'],
    ['pravý vnější rám dveří',921,750,'entrance-frame'],
    ['dveře vlevo od madla',899,750,'entrance-frame'],
    ['dveře vpravo od madla',912,760,'entrance-frame'],
    ['dveře pod madlem',906,795,'entrance-frame'],
    ['špaleta vpravo od dveřního rámu',927,750,'facade-front'],
    ['horní špaleta bočního okna',190,363,'facade-side'],
    ['omítka vlevo od svodu',416,750,'facade-front'],
    ['omítka vpravo od svodu',432,750,'facade-front'],
    ['světlá hrana omítky u horní části svodu',429.5,560,'facade-front'],
    ['světlá hrana omítky uprostřed svodu',429.5,700,'facade-front'],
    ['světlá hrana omítky u spodní části svodu',429.5,900,'facade-front'],
    ['omítka u kolena svodu',418,526,'facade-front'],
    ['roh domu',399,750,'facade-side'],
    ['omítka při šikmé hraně štítu',390,495,'facade-side'],
    ['stín pod hlavním parapetem',600,796,'facade-front'],
    ['omítka vlevo od hlavního parapetu',529,791,'facade-front'],
    ['omítka u pravého konce hlavního parapetu',702,794,'facade-front'],
    ['stín pod malým parapetem',145,763,'facade-side'],
    ['omítka vedle malého parapetu',173,759,'facade-side'],
    ['stín pod horním parapetem',190,510,'facade-side'],
    ['omítka vedle horního parapetu',213,500,'facade-side'],
    ['omítka nad levým výstupkem prahu portálu',1058,876,'facade-front'],
    ['omítka vedle levého výstupku prahu portálu',1057.5,878,'facade-front'],
    ['omítka těsně pod šikmou hranou štítu',299,340,'facade-side'],
    ['omítka u dolního konce hrany štítu',393,493,'facade-side'],
    ['hřeben střechy',600,211,'roof'],
    ['pravý krajový profil štítu',300,325,'roof'],
    ['levý krajový profil štítu',130,355,'roof'],
    ['dolní zakončení krajového profilu',405,499,'roof'],
    ['spodní řada tašek nad okapem',1200,539,'roof'],
    ['pravý konec střešní tašky',1128,350,'roof'],
  ])('přebarvuje dříve vynechané místo: %s',(_,x,y,expected)=>{
    expect(linaPhoto.surfaces.filter(surface=>surfaceCovers(surface,Number(x),Number(y))).map(surface=>surface.id)).toEqual([expected]);
  });
});

