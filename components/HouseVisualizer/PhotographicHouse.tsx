import type { HouseModel, PhotoSurface } from '@/types/configurator';
import { Fragment } from 'react';
import { assetPath } from '@/lib/assetPath';

type Props = {
  house:HouseModel;
  prefix:string;
  fills:Record<PhotoSurface['material'],string>;
};

/** Original pixels supply lighting and fine surface relief, separately inside each mask. */
export function PhotographicHouse({house,prefix,fills}:Props) {
  const scene=house.photo;
  if (!scene) throw new Error(`Chybí fotografická scéna domu ${house.id}.`);
  const source = assetPath(scene.source);
  return <g data-testid="photographic-house" style={{isolation:'isolate'}}>
    <defs>
      {scene.backdrop && <>
        <linearGradient id={`${prefix}-photo-edge-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="black"/>
          <stop offset={scene.backdrop.feather / scene.height} stopColor="white"/>
          <stop offset={1-scene.backdrop.feather / scene.height} stopColor="white"/>
          <stop offset="1" stopColor="black"/>
        </linearGradient>
        <mask id={`${prefix}-photo-edge-mask`} maskUnits="userSpaceOnUse" x="0" y="0" width={scene.width} height={scene.height} style={{maskType:'luminance'}}>
          <rect width={scene.width} height={scene.height} fill={`url(#${prefix}-photo-edge-fade)`}/>
        </mask>
      </>}
      {scene.imageInserts?.map(insert=><Fragment key={insert.id}>
        <clipPath id={`${prefix}-${insert.id}-insert-mask`} clipPathUnits="userSpaceOnUse"><path d={insert.path}/></clipPath>
        {insert.cutouts && <mask id={`${prefix}-${insert.id}-protected`} maskUnits="userSpaceOnUse" x="0" y="0" width={scene.width} height={scene.height} style={{maskType:'luminance'}}>
          <rect width={scene.width} height={scene.height} fill="white"/>
          {insert.cutouts.map((path,index)=><path key={index} d={path} fill="black"/>)}
        </mask>}
        {insert.saturation !== undefined && <filter id={`${prefix}-${insert.id}-saturation`} colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values={String(insert.saturation)}/>
        </filter>}
      </Fragment>)}
      {scene.surfaces.map(surface=>{
        const exponent=surface.material==='facade'?1:.7;
        const shadowLift=surface.shadowLift ?? 0;
        const amplitude=Math.pow(surface.referenceLight,-exponent);
        return <g key={surface.id}>
          {surface.smoothShading?.map((plane,index)=><linearGradient key={index} id={`${prefix}-${surface.id}-smooth-${index}`} gradientUnits="userSpaceOnUse" x1={plane.from[0]} y1={plane.from[1]} x2={plane.to[0]} y2={plane.to[1]}>
            <stop offset="0" stopColor="black" stopOpacity={plane.shadow[0]}/>
            <stop offset="1" stopColor="black" stopOpacity={plane.shadow[1]}/>
          </linearGradient>)}
          <clipPath id={`${prefix}-${surface.id}-mask`} clipPathUnits="userSpaceOnUse">
            <path d={surface.path} clipRule="evenodd"/>
          </clipPath>
          {surface.foregroundDetails?.map((detail,index)=><filter key={index} id={`${prefix}-${surface.id}-detail-${index}`} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
            <feColorMatrix type="saturate" values="0"/>
            <feComponentTransfer>
              <feFuncR type="linear" slope={1/(detail.light-detail.dark)} intercept={-detail.dark/(detail.light-detail.dark)}/>
              <feFuncG type="linear" slope={1/(detail.light-detail.dark)} intercept={-detail.dark/(detail.light-detail.dark)}/>
              <feFuncB type="linear" slope={1/(detail.light-detail.dark)} intercept={-detail.dark/(detail.light-detail.dark)}/>
            </feComponentTransfer>
          </filter>)}
          {surface.foregroundDetails?.map((detail,index)=>detail.preserveColor && <g key={`color-${index}`}>
            <filter id={`${prefix}-${surface.id}-color-${index}`} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
              <feColorMatrix type="saturate" values="0"/>
              <feComponentTransfer>
                <feFuncR type="linear" slope={-1/(Math.min(1,detail.light+.18)-detail.dark)} intercept={Math.min(1,detail.light+.18)/(Math.min(1,detail.light+.18)-detail.dark)}/>
                <feFuncG type="linear" slope={-1/(Math.min(1,detail.light+.18)-detail.dark)} intercept={Math.min(1,detail.light+.18)/(Math.min(1,detail.light+.18)-detail.dark)}/>
                <feFuncB type="linear" slope={-1/(Math.min(1,detail.light+.18)-detail.dark)} intercept={Math.min(1,detail.light+.18)/(Math.min(1,detail.light+.18)-detail.dark)}/>
              </feComponentTransfer>
            </filter>
            <mask id={`${prefix}-${surface.id}-color-mask-${index}`} maskUnits="userSpaceOnUse" x={detail.x} y={detail.y} width={detail.width} height={detail.height} style={{maskType:'luminance'}}>
              <image href={source} width={scene.width} height={scene.height} filter={`url(#${prefix}-${surface.id}-color-${index})`}/>
            </mask>
          </g>)}
          {(surface.cutouts || surface.foregroundDetails) && <mask id={`${prefix}-${surface.id}-cutouts`} maskUnits="userSpaceOnUse" x="0" y="0" width={scene.width} height={scene.height} style={{maskType:'luminance'}}>
            <rect width={scene.width} height={scene.height} fill="white"/>
            {surface.foregroundDetails?.map((detail,index)=><svg key={`detail-${index}`} x={detail.x} y={detail.y} width={detail.width} height={detail.height} viewBox={`${detail.x} ${detail.y} ${detail.width} ${detail.height}`} overflow="hidden">
              <image href={source} width={scene.width} height={scene.height} filter={`url(#${prefix}-${surface.id}-detail-${index})`}/>
            </svg>)}
            {surface.cutouts?.map((path,index)=><path key={index} d={path} fill="black"/>)}
          </mask>}
          <filter id={`${prefix}-${surface.id}-light`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0"/>
            <feComponentTransfer>
              <feFuncR type="gamma" amplitude={amplitude} exponent={exponent} offset="0"/>
              <feFuncG type="gamma" amplitude={amplitude} exponent={exponent} offset="0"/>
              <feFuncB type="gamma" amplitude={amplitude} exponent={exponent} offset="0"/>
            </feComponentTransfer>
            {shadowLift>0 && <feComponentTransfer>
              <feFuncR type="table" tableValues={`${shadowLift} .94`}/>
              <feFuncG type="table" tableValues={`${shadowLift} .94`}/>
              <feFuncB type="table" tableValues={`${shadowLift} .94`}/>
            </feComponentTransfer>}
          </filter>
          <filter id={`${prefix}-${surface.id}-shine`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0"/>
            <feComponentTransfer>
              <feFuncR type="linear" slope="1.4" intercept={-surface.referenceLight*1.4}/>
              <feFuncG type="linear" slope="1.4" intercept={-surface.referenceLight*1.4}/>
              <feFuncB type="linear" slope="1.4" intercept={-surface.referenceLight*1.4}/>
            </feComponentTransfer>
          </filter>
        </g>;
      })}
    </defs>
    {scene.backdrop && <image data-testid="house-backdrop" href={assetPath(scene.backdrop.source)} x={scene.backdrop.bounds[0]} y={scene.backdrop.bounds[1]} width={scene.backdrop.bounds[2]} height={scene.backdrop.bounds[3]} preserveAspectRatio="none"/>}
    <image data-testid="house-photo" href={source} width={scene.width} height={scene.height} mask={scene.backdrop ? `url(#${prefix}-photo-edge-mask)` : undefined}/>
    {scene.imageInserts?.map(insert=><image key={insert.id} data-testid={insert.id} href={assetPath(insert.source)} x={insert.sourceOffset?.[0]} y={insert.sourceOffset?.[1]} width={scene.width} height={scene.height} clipPath={`url(#${prefix}-${insert.id}-insert-mask)`} mask={insert.cutouts ? `url(#${prefix}-${insert.id}-protected)` : undefined} filter={insert.saturation !== undefined ? `url(#${prefix}-${insert.id}-saturation)` : undefined}/>)}
    {scene.surfaces.map(surface=><g key={surface.id} clipPath={`url(#${prefix}-${surface.id}-mask)`} mask={surface.cutouts || surface.foregroundDetails?`url(#${prefix}-${surface.id}-cutouts)`:undefined} style={{isolation:'isolate'}}>
      <path data-testid={surface.id} d={surface.path} fillRule="evenodd" fill={fills[surface.material]}/>
      {surface.horizontalGrain && fills[surface.material].startsWith('url(') && <path d={surface.horizontalGrain} fill={`url(#${prefix}-${surface.material}-horizontal)`}/>}
      <image href={surface.source ? assetPath(surface.source) : source} width={scene.width} height={scene.height} filter={`url(#${prefix}-${surface.id}-light)`} style={{mixBlendMode:'multiply'}}/>
      <image href={surface.source ? assetPath(surface.source) : source} width={scene.width} height={scene.height} filter={`url(#${prefix}-${surface.id}-shine)`} opacity={surface.highlightOpacity ?? (surface.material==='facade'?.12:.4)} style={{mixBlendMode:'screen'}}/>
      {surface.smoothShading?.map((plane,index)=><g key={index} data-testid={`${surface.id}-smooth-${index}`}>
        <path d={plane.path} fill={fills[surface.material]}/>
        <path d={plane.path} fill={`url(#${prefix}-${surface.id}-smooth-${index})`}/>
      </g>)}
    </g>)}
    {/* Restore foliage hue without reintroducing the original bright background. */}
    {scene.surfaces.flatMap(surface=>surface.foregroundDetails?.map((detail,index)=>detail.preserveColor && <g key={`${surface.id}-color-${index}`} mask={`url(#${prefix}-${surface.id}-color-mask-${index})`} style={{mixBlendMode:'color'}}>
      <image href={source} width={scene.width} height={scene.height}/>
    </g>) ?? [])}
  </g>;
}
