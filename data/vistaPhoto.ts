import type { PhotoScene } from '@/types/configurator';

// Coordinates refer to the 1774 × 887 daylight photograph. Glazing, stone,
// balustrades and furniture keep their original pixels. A structural glass joint
// is deliberately not treated as an opaque window profile.
const leftWindow = 'M227 274 L301 257 L301 386 L227 393 Z';
const leftGlass = [
  'M237 279 L250 276 L250 389 L237 391 Z',
  'M257 275 L280 270 L280 387 L257 389 Z',
  'M287 269 L299 266 L299 385 L287 387 Z',
];
const atrium = 'M498 227 L882 149 L882 701 L498 691 Z';
const openGlazingSource = '/houses/vista-open-glazing.png';
// Straight staircase with an oak library beneath it; interior stays untinted.
const staircaseSource = '/houses/vista-library-natural.png';
const columnSource = '/houses/vista-column.png';
const column = 'M882 480 L934 477 L934 702 L882 701 Z';
// Replace the atrium and front portal glass locally, keeping earlier entrance
// and structural-joint corrections and every other part of the photograph.
const openGlazing = atrium + ' M881 480 L1182 469 L1182 707 L881 702 Z';
const atriumGlass = [
  'M508 233 L598 215 L598 446 L508 452 Z',
  'M612 213 L724 190 L724 438 L612 445 Z',
  'M738 188 L875 160 L875 423 L738 437 Z',
  'M508 457 L598 452 L598 691 L508 688 Z',
  'M612 451 L724 444 L724 693 L612 691 Z',
  'M738 443 L875 429 L875 697 L738 694 Z',
];
const terraceWindows = 'M1201 196 L1327 253 L1327 419 L1201 388 Z M1395 286 L1432 303 L1432 445 L1395 434 Z';
const terraceGlass = [
  'M1208 210 L1235 222 L1235 397 L1208 390 Z',
  'M1249 229 L1284 245 L1284 409 L1249 400 Z',
  'M1292 248 L1304 253 L1304 414 L1292 411 Z',
  'M1402 299 L1421 308 L1421 439 L1402 434 Z',
  // Balcony chairs occlude the far window; they must never receive a tint.
  'M1353 398 L1370 400 L1389 417 L1401 414 L1425 416 L1447 438 L1449 457 L1350 434 Z',
];
const balconyFront = 'M1190 325 L1218 324 L1450 413 L1450 465 L1190 399 Z';
const aboveBalcony = 'M1190 190 L1450 290 L1450 413 L1218 324 L1190 325 Z';
const portal = 'M934 477 L1184 463 L1601 533 L1601 680 L1184 711 L934 703 Z';
// The optical glass joint stays independent of the frame decor, with the
// source photograph's bronze cast removed only inside this narrow silhouette.
const structuralJoint = 'M1182 469 L1186 470 L1186 709 L1182 709 Z';
const portalGlass = [
  'M945 483 L1182 470 L1182 704 L945 699 Z',
  'M1186 472 L1297 491 L1297 699 L1186 704 Z',
  'M1318 495 L1461 520 L1461 686 L1318 698 Z',
  'M1478 522 L1518 529 L1518 682 L1478 685 Z',
  'M1526 530 L1577 538 L1577 680 L1526 682 Z',
  // Preserve the optical joint instead of recolouring it as a thick mullion.
  structuralJoint,
  'M1510 642 L1532 638 L1550 647 L1573 641 L1590 644 L1603 643 L1603 698 L1510 698 Z',
];
// Fixed sidelight to the right of the solid entrance leaf. The image insert
// extends under the tintable frame to prevent an antialiased brown seam.
const entranceGlass = 'M360 460 L398 463 L398 682 L360 684 Z';

export const vistaPhoto: PhotoScene = {
  source: '/houses/vista-daylight.png', width: 1774, height: 887,
  backdrop: { source: '/houses/vista-surroundings-4x3.png', bounds: [0, -221.75, 1774, 1330.5], feather: 55 },
  imageInserts: [{
    id: 'vista-open-glazing', source: openGlazingSource, path: openGlazing,
  }, {
    // Replace the interior within the existing aperture only. The exterior
    // profiles retain their masks; the column and adjacent portal are separate.
    id: 'vista-staircase', source: staircaseSource, path: atrium,
  }, {
    id: 'vista-column-insert', source: columnSource,
    path: 'M882 477 L946 473 L946 704 L882 704 Z',
  }, {
    id: 'vista-structural-joint', source: '/houses/vista-daylight.png',
    path: structuralJoint, saturation: 0,
  }, {
    id: 'vista-entrance-closed', source: '/houses/vista-entrance-closed.png',
    path: 'M301 443 L405 453 L405 690 L301 690 Z',
  }, {
    id: 'vista-entrance-glass', source: '/houses/vista-entrance-glass.png',
    path: 'M359 459 L399 462 L399 683 L359 685 Z',
  }],
  surfaces: [
    {
      id: 'vista-facade-left', material: 'facade', referenceLight: .88,
      path: 'M129 240 L459 158 L518 175 L498 180 L498 411 L277 386 L129 405 Z',
      cutouts: ['M216 274 L301 256 L301 389 L226 395 L216 396 Z'],
    },
    {
      id: 'vista-window-reveal', material: 'facade', referenceLight: .88,
      path: 'M216 274 L301 256 L301 257 L227 274 L227 393 L216 396 Z',
    },
    {
      id: 'vista-facade-upper', material: 'facade', referenceLight: .9,
      path: 'M498 180 L895 92 L978 129 L1180 84 L1492 273 L1492 312 L1432 319 L1432 303 L1201 196 L1201 388 L882 416 L882 149 L498 227 Z',
    },
    {
      id: 'vista-facade-terrace', material: 'facade', referenceLight: .92,
      path: 'M882 416 L1206 388 L1646 502 L1646 641 L1601 641 L1601 533 L1184 463 L882 481 Z',
      // Olive leaves in front of the far end of the wall retain their colour.
      foregroundDetails: [{x:1601,y:547,width:46,height:94,dark:.28,light:.85,preserveColor:true}],
    },
    {
      id: 'vista-column', material: 'facade', source: columnSource,
      path: column, referenceLight: .9,
    },
    { id: 'vista-left-window', material: 'windows', path: leftWindow, cutouts: leftGlass, referenceLight: .31, shadowLift: .3, highlightOpacity: .08, horizontalGrain: 'M227 274 L301 257 L301 267 L227 284 Z' },
    {
      id: 'vista-atrium', material: 'windows', path: atrium, cutouts: atriumGlass,
      source: staircaseSource,
      referenceLight: .31, shadowLift: .3, highlightOpacity: .08,
      horizontalGrain: 'M498 227 L882 149 L882 160 L498 238 Z M498 452 L882 421 L882 432 L498 460 Z M498 688 L882 697 L882 701 L498 691 Z',
      foregroundDetails: [{x:498,y:682,width:200,height:20,dark:.2,light:.65,preserveColor:true}],
    },
    { id: 'vista-terrace-windows', material: 'windows', path: terraceWindows, cutouts: [...terraceGlass, balconyFront], referenceLight: .31, shadowLift: .3, highlightOpacity: .08 },
    // Glass in front of the profiles has its own softer lighting response.
    { id: 'vista-terrace-windows-behind-glass', material: 'windows', path: terraceWindows, cutouts: [...terraceGlass, aboveBalcony], referenceLight: .75, shadowLift: .18, highlightOpacity: .04 },
    {
      id: 'vista-portal', material: 'portal', path: portal, cutouts: portalGlass,
      source: columnSource,
      referenceLight: .31, shadowLift: .3, highlightOpacity: .08,
      horizontalGrain: 'M934 477 L1184 463 L1601 533 L1601 541 L1184 471 L934 485 Z M934 698 L1184 704 L1601 677 L1601 680 L1184 711 L934 703 Z',
    },
    {
      id: 'vista-entrance', material: 'door', referenceLight: .32, shadowLift: .18, highlightOpacity: .08,
      // Closed leaf and fixed sidelight share one plane. Its corrected photo
      // must supply the lighting too, otherwise the old angled panel returns.
      source: '/houses/vista-entrance-closed.png',
      path: 'M302 445 L405 455 L405 689 L302 689 Z',
      cutouts: [entranceGlass, 'M336.5 553 L340.5 553 L340.5 650 L336.5 650 Z'],
    },
  ],
};
