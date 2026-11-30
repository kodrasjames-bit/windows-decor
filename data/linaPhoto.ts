import type { PhotoScene } from '@/types/configurator';
import { linaRoofOutline } from './linaRoofOutline';

// Coordinates match the supplied 1448 × 1086 reference image exactly.
// Holes protect glass, seals, handles, rainwater pipes and stone window sills.
// Share the exterior contour with the facade cutout: no untinted rim or competing facade overlay.
const mainFrame = 'M535 604.5 L690 611.5 L690 785 L535 787 Z';
const smallFrame = 'M137 646 L170 640 L170 755 L137 755 Z';
// The left reveal is plaster: the frame starts at x192, behind the reveal.
const upperFrame = 'M192 369 L210 361 L210 495 L192 501.5 Z';
// Stop at the actual outer profile, before the right reveal and bottom sill.
const portalFrame = 'M1061 637 L1277.5 645.9 L1277.5 865.5 L1061 873.5 Z';
const doorFrame = 'M839 631 L924 636 L924 880 L839 885 Z';
// Exclude only the stone itself. Cast shadows belong to the plaster and must
// receive facade tint; generous rectangular cutouts leave pale halos in dark finishes.
const mainSill = 'M532 787.5 L703 784.8 L703 790.2 L532 793.5 Z';
const smallSill = 'M117.5 756 L172.5 755 L172.5 761 L117.5 760.5 Z';
const upperSill = 'M173.5 508 L212 495 L212 501.5 L173.5 514 Z';
// Replace the old projecting stone sill and its shadow with paving up to the
// frame. Start at the frame's lower contour, preserving its track and glass.
// Keep the plaster corner left of x1061 in the facade layer; the replacement
// photo still contains a pale sill end there, which must not be restored.
const portalThreshold = 'M1061 873.5 L1277.5 865.5 L1291 867.5 L1291 882 L1058 890 L1058 882 L1061 882 Z';
// Remove the remaining sill end with adjacent paving pixels, not facade tint.
// The small wedge sits below the frame and joins the terrace without a step.
const portalPavingCorner = 'M1052 880.6 L1061 879.96 L1064 879.73 L1064 887 L1052 887 Z';
// The recessed stone tread starts at the door, above the facade's bottom edge.
// Keep its upper surface and cast shadows out of the plaster material.
const entranceStep = 'M838 885 L924 880 L943 881 L980 886 L1020 884.5 L1030 952 L814 954 L814 894 L838 894 Z';
// Trace the pipe itself, including its offset, rather than excluding a wide wall strip.
// The straight pipe ends at x429. The next pixel is the bright plaster edge,
// not a metallic highlight, and must follow the selected facade color.
const drainpipe = 'M434 483 L446 484 L445 516 L443 523 L432 541 L429 548 L429 955 L418 955 L418 544 L420 536 L432 516 L434 510 Z';
const mainGlass = 'M540.5 620.5 L599.5 623 L599.5 770 L541 770 Z M619 624 L674 626 L674 769 L619 769.5 Z';
// The fixed pane reaches the left opening edge; there is no visible upright there.
// Follow the sloping glass edges below the top profiles, not a rectangular inset.
const portalGlass = 'M1061 646.5 L1153.5 650 L1153.5 857 L1061 861 Z M1170.5 650.5 L1263.5 654.5 L1263.5 852.5 L1170.5 858.5 Z';
// The right glass edge disappears behind the reveal; do not invent a right
// upright over the reflection. The visible left sash and head remain opaque.
const smallGlass = 'M149 658 L170 654 L170 744.5 L149 745.5 Z';
// The visible left sash occupies x192–201. The pane starts behind it at
// x201 and continues to the right reveal, just like the lower side window.
// Cutting out x194–204 incorrectly preserved most of the original dark sash.
const upperGlass = 'M201 379 L210 374 L210 488 L201 492 Z';
const doorGlass = 'M858 670 L869 670.5 L869 844 L858 844 Z';
// Protect the pull and its mounts, not their rectangular bounding box or cast shadow.
const doorHardware = [
  'M905 725 L907 723.5 L908.5 725 L908.5 792 L905 792 Z',
  'M908.5 732.5 L911 732.5 L911 735 L908.5 735 Z',
  'M902 778 L905 779 L905 781 L902 780 Z',
  'M908.5 778 L910.5 778 L910.5 781 L908.5 781 Z',
  'M898 703 L899.5 699.5 L901 701 L901 704 L903 706 L900 708 L897 706 Z',
];

// Ground-only insert: keep the original photograph for every architectural
// surface and light map. Include the approach path and lawn so the raised ground
// joins the terrace continuously, without restoring the old curb at a clip edge.
// On the right wall, follow the raised paving level instead of the old plinth
// baseline. This excludes the obsolete dark plinth seam from the facade.
const terrace = 'M980 886 L1060 880 L1291 868 L1360.5 864.5 L1448 855 L1448 1086 L0 1086 L0 931 L153 982 L826 944 L826 924 L998 918 L998 896 Z';

// Rear fence is visible only outside the building silhouette. The planting bed
// includes the plinth behind foliage, while the original downpipe stays intact.
const garden = 'M0 630 L80 630 L80 848 L0 848 Z M1360 620 L1448 620 L1448 882 L1359 882 L1359 868 Z M0 848 L80 848 L417 918 L417 955 L429 955 L429 913 L826 894 L826 925 L860 944 L153 983 L0 931 Z';

export const linaPhoto: PhotoScene = {
  source: '/houses/lina-photo.png', width:1448, height:1086,
  imageInserts: [
    { id: 'lina-garden', source: '/houses/lina-garden-concrete.png', path: garden },
    { id: 'lina-terrace', source: '/houses/lina-terrace-level.png', path: terrace },
    // Include the fine grass/paving boundary, retaining the established terrace.
    { id: 'lina-lawn', source: '/houses/lina-garden-concrete.png', path: 'M255 1042 L1448 955 L1448 1086 L349 1086 Z' },
    { id: 'lina-portal-flush', source: '/houses/lina-terrace-level.png', path: portalThreshold },
    { id: 'lina-portal-paving-corner', source: '/houses/lina-terrace-level.png', path: portalPavingCorner, sourceOffset: [0, -8] },
    // One continuous source for both treads, risers and their perimeter.
    { id: 'lina-entrance-steps', source: '/houses/lina-steps-aligned.png', path: entranceStep },
    // Replace the washed-out sky and its tree-line background. Protect the
    // exact tile silhouette, gutter and walls; all architectural pixels stay registered.
    { id: 'lina-sky', source: '/houses/lina-blue-sky.png',
      path: 'M0 0 L1448 0 L1448 855 L0 855 Z',
      cutouts: [
        linaRoofOutline,
        'M195 169 L400 496 L400 511 L1361 578 L1361 920 L400 960 L77 849 L77 584 Z',
        'M397 477 L1391 553 L1387 566 L1361 579 L400 512 Z',
      ],
    },
  ],
  surfaces: [
    {
      id:'facade-side', material:'facade', referenceLight:.96,
      // Cover the plaster's outer edge pixels, including its bright antialiased
      // fringe. The garden insert overlaps underneath; it must not leave a white seam.
      // Overlap the front plane by one pixel at the shared corner.
      path:'M77.5 566 L195 170 L397 497 L397 509 L401 511 L401 915 L77.5 848 Z',
      cutouts:[
        smallFrame, upperFrame,
        smallSill, upperSill,
      ],
    },
    {
      id:'facade-front', material:'facade', referenceLight:.96,
      // The wall edge is vertical; the old inward taper exposed a pale strip.
      path:'M400 511 L1360.5 578 L1360.5 868 L400 915 Z',
      // The old sill's dark end was baked into the plaster light map. Restore
      // the adjacent plaster illumination above the paving, not its old shadow.
      smoothShading:[{
        path:'M1056 874 L1061 874 L1061 880 L1056 880.4 Z',
        from:[1056,874], to:[1061,880], shadow:[.12,.12],
      }],
      cutouts:[
        drainpipe, mainFrame,
        mainSill,
        doorFrame, portalFrame, entranceStep,
        portalThreshold, portalPavingCorner, terrace,
      ],
    },
    {
      id:'roof', material:'roof', referenceLight:.48,
      // One continuous silhouette includes ridge caps and both gable verges.
      // The concave underside follows the plaster; gutter and downpipe stay outside.
      path:linaRoofOutline,
    },
    {
      id:'living-window-frame', material:'windows', referenceLight:.48,
      path:`${mainFrame} ${mainGlass}`,
      horizontalGrain:'M535 604.5 L690 611.5 L690 628 L535 622 Z M535 770 L690 769 L690 785 L535 787 Z',
    },
    {
      id:'small-window-frame', material:'windows', referenceLight:.48,
      path:`${smallFrame} ${smallGlass}`,
      horizontalGrain:'M137 646 L170 640 L170 654 L149 658 L137 658 Z M137 745.5 L170 744.5 L170 755 L137 755 Z',
    },
    {
      id:'upper-window-frame', material:'windows', referenceLight:.48,
      path:`${upperFrame} ${upperGlass}`,
      horizontalGrain:'M192 369 L210 361 L210 374 L201 379 L192 379 Z M192 493 L201 492 L210 488 L210 495 L192 501.5 Z',
    },
    {
      id:'sliding-portal-frame', material:'portal', referenceLight:.48,
      path:portalFrame,
      cutouts:[portalGlass],
      horizontalGrain:'M1061 637 L1277.5 645.9 L1263 658 L1061 649 Z M1061 861 L1277.5 855 L1277.5 865.5 L1061 873.5 Z',
    },
    {
      id:'entrance-frame', material:'door', referenceLight:.4,
      path:doorFrame,
      cutouts:[doorGlass, ...doorHardware],
    },
  ],
};
