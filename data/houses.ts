import type { HouseConfiguration, HouseModel } from '@/types/configurator';
import { linaPhoto } from './linaPhoto';
import { ariaPhoto } from './ariaPhoto';
import { vistaPhoto } from './vistaPhoto';
export const houses: HouseModel[] = [{
  id: 'lina', name: 'Dům Lina', description: 'Rodinný dům · sedlová střecha', renderer: 'photographic',
  photo:linaPhoto, previewImage:'/houses/lina-blue-sky.png',
  availableElements: { windows: true, entranceDoor: true, slidingPortal: true, facade: true, roof: true },
  views: {
    full: { label: 'Celý dům', viewBox: [0, 0, 1448, 1086] },
    medium: { label: 'Přiblížení', viewBox: [484, 418, 884, 663] },
  },
  frontOpenings: [
    { id: 'living-window', kind: 'window', x: 52, y: 38, width: 174, height: 145, leaves: 2 },
    { id: 'sliding-portal', kind: 'portal', x: 262, y: 38, width: 244, height: 239, leaves: 2 },
    { id: 'entrance', kind: 'door', x: 550, y: 38, width: 82, height: 239, leaves: 1 },
  ],
  sideOpenings: [{ id: 'small-window', kind: 'window', x: 90, y: 53, width: 110, height: 112, leaves: 1 }],
}, {
  id: 'aria', name: 'Bungalov Aria', description: 'Bungalov · prosklený roh', renderer: 'photographic',
  photo: ariaPhoto, previewImage: ariaPhoto.source,
  availableElements: { windows: true, entranceDoor: true, slidingPortal: true, facade: true, roof: true },
  views: {
    full: { label: 'Celý dům', viewBox: [0, 0, 1448, 1086] },
    medium: { label: 'Přiblížení', viewBox: [365, 270, 1020, 765] },
  },
  frontOpenings: [], sideOpenings: [],
}, {
  id: 'vista', name: 'Vila Vista', description: 'Patrová vila · prosklené atrium', renderer: 'photographic',
  photo: vistaPhoto, previewImage: '/houses/vista-surroundings-4x3.png',
  // The roof membrane is hidden behind parapets; plaster parapets belong to the facade.
  availableElements: { windows: true, entranceDoor: true, slidingPortal: true, facade: true, roof: false },
  views: {
    full: { label: 'Celý dům', viewBox: [0, -221.75, 1774, 1330.5] },
    medium: { label: 'Přiblížení', viewBox: [843, 242.25, 830, 622.5] },
  },
  frontOpenings: [], sideOpenings: [],
}];
export const defaultConfiguration: HouseConfiguration = {
  houseId: 'lina', windowMaterialId: 'plastic-standard-101-golden-oak-51-standard', portalMaterialId: 'plastic-standard-101-golden-oak-51-standard',
  doorMaterialId: 'plastic-standard-105-anthrazitgrau-70-standard', facadeColorId: 'cream', roofColorId: 'anthracite', activeView: 'full',
};
