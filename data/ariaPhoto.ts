import type { PhotoScene } from '@/types/configurator';
import { ariaRoofOutline } from './ariaRoofOutline';

// Coordinates in the original 1448 × 1086 photograph. The silicone corner
// joint belongs to the glazing, never to the opaque portal profiles.
// Include the external head/jamb profiles; these are frame, not facade shadow.
const windowOutline = 'M184 520 L305 515 L305 629 L184 629 Z';
// Follow the dark outer door profile, excluding the lit plaster on the head
// and right jamb. Door lighting would amplify that plaster into a pale halo.
const doorOutline = 'M425 511 L495.5 508.5 L495.5 699 L425 697 Z';
const portalOutline = 'M651 492 L1121 469 L1268 514 L1268 699 L1122 735 L651 716 Z';
// Keep facade under the antialiased left edge of the opaque portal profile.
// Matching cutout and frame boundaries otherwise expose a hairline of the photo.
const portalFacadeCutout = 'M652 492 L1121 469 L1268 514 L1268 699 L1122 735 L652 716 Z';
const portalGlass = [
  'M665 503 L854 495 L854 715 L665 707 Z',
  // One continuous cutout wraps around the structural glass corner.
  'M871 490 L1119 477 L1212 503 L1212 705 L1121 728 L871 716 Z',
  'M1217 505 L1254 516 L1254 696 L1217 704 Z',
];

// The lamp cutout follows only the small oval diffuser, not the bright plaster
// around it. An enclosing rectangle exposes a pale tile on dark facade colours.
const entranceDownlight = 'M431.8 477.8 L432.3 476.9 L433.5 476.4 L435.1 476.3 L437 476.6 L438 477.3 L438.2 478 L437.4 478.6 L435.5 479 L433.6 478.9 L432.3 478.5 Z';
// Trace the plaster/metal boundary beneath the right gutter. The far end is
// three pixels higher than the old straight diagonal; include its lit lip.
const sideSoffitEdge = 'M1169 424 L1170 427 L1200 441 L1250 464 L1300 486 L1357 512 L1358 514 L1356 516 L1327 516.5';
const sideSoffit = `${sideSoffitEdge} L1127 438 Z`;

export const ariaPhoto: PhotoScene = {
  source: '/houses/aria-bungalow.png', width: 1448, height: 1086,
  surfaces: [
    {
      id: 'aria-facade-front', material: 'facade', referenceLight: .83,
      // One continuous mask includes soffit and wall, avoiding an antialias seam.
      // Extend one source pixel beneath the side plane, including the diagonal
      // soffit joint. The side plane paints over it without exposing white pixels.
      path: 'M84 494 L1169 424 L1170 424.5 L1128 438.5 L1128 734 L651 715 L512 708 L333 702 L113 693 L113 500 Z',
      cutouts: [windowOutline, doorOutline, portalFacadeCutout,
        entranceDownlight,
        // Solid objects have geometric cutouts; foliage uses a per-pixel key below.
        'M176 629 L306 629 L306 634.5 L176 632.5 Z',
        // Follow the recessed threshold instead of cutting a triangle out of
        // the plaster between the door and the right planter.
        'M333 700 L374 700 L374 698 L396 699 L424 696 L495 700 L496 704.5 L512 705.5 L512 720 L333 720 Z',
        'M312 674 L334 672.7 L354.5 673.2 L354.5 700 L334 700 L334 709 L312 709 Z',
        'M512 678 L535.5 676.7 L557.5 676.7 L557.5 715.5 L536 718 L512 716.5 Z',
      ],
      foregroundDetails: [
        { x: 113, y: 651, width: 89, height: 51, dark: .28, light: .58, preserveColor: true },
        { x: 302, y: 615, width: 64, height: 60, dark: .28, light: .58, preserveColor: true },
        { x: 502, y: 614, width: 65, height: 65, dark: .28, light: .58, preserveColor: true },
      ],
    },
    {
      id: 'aria-facade-side', material: 'facade', referenceLight: .83,
      path: `${sideSoffitEdge} L1327 690 L1127 734 L1127 438 Z`,
      cutouts: [portalOutline],
      // The original soffit has mottled highlights. Keep this plain plane
      // smooth while retaining the source pixels on the wall, gutter and glass.
      smoothShading: [{
        path: sideSoffit,
        from: [1247, 462], to: [1237, 487], shadow: [.10, .24],
      }],
    },
    {
      id: 'aria-roof', material: 'roof', referenceLight: .38,
      // The narrow diagonal on the right is a gutter, not another roof plane.
      path: ariaRoofOutline,
    },
    {
      id: 'aria-window-frame', material: 'windows', referenceLight: .22, shadowLift: .5, highlightOpacity: .06,
      path: windowOutline,
      cutouts: ['M200 531 L254 528 L254 622 L200 622 Z', 'M267 528 L304 526 L304 622 L267 622 Z'],
      horizontalGrain: 'M184 520 L305 516 L305 526 L184 531 Z M183 621 L305 621 L305 631 L183 631 Z',
    },
    {
      id: 'aria-entrance-frame', material: 'door', referenceLight: .26,
      path: doorOutline,
      cutouts: [
        'M476 578 L480 578 L480 654 L476 654 Z',
        // Preserve the real metal fittings, not an unrelated rectangular patch.
        'M480 605 L484.5 604.5 L485 608.5 L482 610 L480 608 Z',
        'M480.5 615 L484.5 614 L485 618 L481.5 619 L480 617 Z',
        'M490.5 610.5 L492.5 610 L493 612.5 L492 614.5 L492.8 616 L491.5 617.5 L490.5 616 L491 614.5 Z',
        'M479 583 L482 582.5 L482 585 L479 585.5 Z',
        'M479 647 L482 647 L482 650 L479 650 Z',
      ],
    },
    {
      id: 'aria-portal-frame', material: 'portal', referenceLight: .22, shadowLift: .32, highlightOpacity: .06,
      path: portalOutline, cutouts: portalGlass,
      horizontalGrain: 'M649 492 L1121 469 L1268 514 L1254 522 L1119 477 L665 503 L649 503 Z M649 707 L1121 727 L1268 691 L1268 699 L1122 735 L649 716 Z',
    },
  ],
};
