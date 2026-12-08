import { LatLng } from "leaflet";

export class MeasureMap {

  startCoordinate?: LatLng;
  endCoordinate?: LatLng;
  distance?: number;
  unitDistance?: UnitDistance;
}

export type UnitDistance = "m" | "km";