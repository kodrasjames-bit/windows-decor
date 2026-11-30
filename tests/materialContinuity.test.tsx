import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { MaterialDefs } from '@/components/HouseVisualizer/MaterialDefs';
import { importedMaterials } from '@/data/importedMaterials';

describe('Souvislé napojení skutečných dekorů', () => {
  it('nevytvoří barevný předěl na vnitřních ani opakovaných hranách všech 70 vzorků', async () => {
    // Rasterize the real SVG definitions: DOM attributes alone cannot detect a
    // wrong reflection, uncovered half-tile, or visible discontinuity.
    for (const material of importedMaterials) {
      // librsvg does not decode embedded WebP; use lossless PNG in this test.
      const png=await sharp(readFileSync(path.join('public', material.textureUrl!))).resize(360,240).png().toBuffer();
      const dataUrl='data:image/png;base64,'+png.toString('base64');
      const markup=renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width="400" height="720">
        <MaterialDefs prefix="test" detail={false} materials={{door:{...material,textureUrl:dataUrl}}}/>
        <rect width="400" height="720" fill="url(#test-door)"/>
      </svg>);
      const {data,info}=await sharp(Buffer.from(markup)).removeAlpha().raw().toBuffer({resolveWithObject:true});
      const pixel=(x:number,y:number,c:number)=>data[(y*info.width+x)*info.channels+c];
      for (const x of [100,200,300]) {
        let jump=0;
        for(let y=0;y<info.height;y++) for(let c=0;c<3;c++) jump+=Math.abs(pixel(x-1,y,c)-pixel(x,y,c));
        expect(jump/(info.height*3),`${material.id}: vertical seam ${x}`).toBeLessThan(2);
      }
      for (const y of [180,360,540]) {
        let jump=0;
        for(let x=0;x<info.width;x++) for(let c=0;c<3;c++) jump+=Math.abs(pixel(x,y-1,c)-pixel(x,y,c));
        expect(jump/(info.width*3),`${material.id}: horizontal seam ${y}`).toBeLessThan(2);
      }
      // A broken pattern that renders only the fallback color must not pass.
      const sourceStats=await sharp(png).stats();
      if(sourceStats.channels[0].stdev>2) {
        const outputStats=await sharp(data,{raw:info}).stats();
        expect(outputStats.channels[0].stdev,material.id).toBeGreaterThan(.1);
      }
    }
  },60000);
});
