import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import Home from '@/app/page';
import { MaterialDefs } from '@/components/HouseVisualizer/MaterialDefs';
import { swatchStyle } from '@/components/MaterialPalette';
import { assetPath } from '@/lib/assetPath';
import { PhotographicHouse } from '@/components/HouseVisualizer/PhotographicHouse';
import { houses } from '@/data/houses';
import { importedMaterials } from '@/data/importedMaterials';

afterEach(() => vi.unstubAllEnvs());

describe('Public assets on GitHub Pages', () => {
  it('loads the supplied original decor in thumbnails and SVG without applying another color tint',()=>{
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH','/windows-decor');
    const material=importedMaterials[0];
    expect(swatchStyle(material).backgroundImage).toBe('url("/windows-decor'+material.thumbnail+'")');
    const html=renderToStaticMarkup(<svg><MaterialDefs materials={{windows:material}} prefix="catalog" detail/></svg>);
    expect(html).toContain('href="/windows-decor'+material.textureUrl+'"');
    expect(html).not.toContain('feColorMatrix');
    expect(html).toContain('translate(100 0) rotate(90)');
  });
  it('prefixes local photographic inserts without changing their SVG clip reference', () => {
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/windows-decor');
    const house = houses.find(house => house.id === 'vista');
    expect(house).toBeDefined();
    const html = renderToStaticMarkup(<svg><PhotographicHouse house={house!} prefix="vista-test" fills={{windows:'#333',portal:'#333',door:'#333',facade:'#eee',roof:'#333'}} /></svg>);
    expect(html).toContain('href="/windows-decor/houses/vista-entrance-glass.png"');
    expect(html).toContain('href="/windows-decor/houses/vista-open-glazing.png"');
    expect(html).toContain('href="/windows-decor/houses/vista-column.png"');
    expect(html).toContain('href="/windows-decor/houses/vista-library-natural.png"');
    expect(html).toContain('href="/windows-decor/houses/vista-surroundings-4x3.png"');
    expect(html).toContain('clip-path="url(#vista-test-vista-entrance-glass-insert-mask)"');
    // The replacement must also provide relief: reusing the original photo
    // would resurrect the angled leaf and the old handle in every decor.
    expect(html).toContain('href="/windows-decor/houses/vista-entrance-closed.png" width="1774" height="887" filter="url(#vista-test-vista-entrance-light)"');
    expect(html).toContain('href="/windows-decor/houses/vista-entrance-closed.png" width="1774" height="887" filter="url(#vista-test-vista-entrance-shine)"');
  });

  it('prefixes every house, texture and thumbnail reference in the rendered page', () => {
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/windows-decor');
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('/windows-decor/houses/lina-photo.png');
    expect(html).toContain('/windows-decor/houses/lina-terrace-level.png');
    expect(html).toContain('/windows-decor/houses/lina-garden-concrete.png');
    expect(html).toContain('/windows-decor/houses/lina-steps-aligned.png');
    // Next/Image encodes thumbnail URLs in the unit-test rendering context.
    expect(html.replaceAll('%2F', '/')).toContain('/windows-decor/houses/vista-surroundings-4x3.png');
    expect(html).toContain('/windows-decor/houses/lina-blue-sky.png');
    expect(html).toContain('/windows-decor'+importedMaterials[0].textureUrl);
    expect(html).not.toMatch(/(?:href|src)="\/(?:houses|textures)\//);
    expect(html).not.toContain('url(&quot;/textures/');
  });

  it('supports independent thumbnails and detail textures added later', () => {
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/windows-decor');
    const material = { id: 'oak', name: 'Dub', type: 'texture' as const, value: '#aa7744',
      thumbnail: '/textures/thumb.webp', textureUrl: '/textures/oak.webp', detailTextureUrl: '/textures/detail.webp' };
    expect(swatchStyle(material).backgroundImage).toBe('url("/windows-decor/textures/thumb.webp")');
    const html = renderToStaticMarkup(<svg><MaterialDefs materials={{ windows: material }} prefix="test" detail /></svg>);
    expect(html).toContain('href="/windows-decor/textures/detail.webp"');
    expect(html).toContain('href="#test-windows"');
  });

  it('preserves local root paths and external URLs', () => {
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '');
    expect(assetPath('/houses/lina-photo.png')).toBe('/houses/lina-photo.png');
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/windows-decor');
    for (const source of ['https://example.com/oak.png', '//example.com/oak.png', 'data:image/png;base64,AA', '#pattern', '/windows-decor/houses/lina-photo.png']) {
      expect(assetPath(source)).toBe(source);
    }
  });
});
