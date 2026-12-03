import { Injectable, signal } from '@angular/core';
import { MeasureMap, UnitDistance } from '../models/MeasureMap';
import { MapService } from './map.service';
import { LatLng, Marker, Polyline } from 'leaflet';
import { MarkerFactoryService } from './marker-factory.service';
import * as L from 'leaflet';
import { LineString, MultiLineString } from 'geojson';

@Injectable({
  providedIn: 'root',
})
export class MeasureService {
  
  _measureResult = signal<MeasureMap>(new MeasureMap());

  measureResult = this._measureResult.asReadonly();

  private measureMarkers: Marker<any>[] = [];
  private line?: Polyline<LineString | MultiLineString, any>;

  constructor(private mapService: MapService, private markerFactoryService: MarkerFactoryService) {}

  async init(){
    this.mapService.setIsActiveModuleMeasure(true);

    await this.resetMapDisplay();
    this.initClickListener();
  }

  async close(){
    this.reset();
    this.removeClickListener();

    this.mapService.setIsActiveModuleMeasure(false);

    await this.resetMapDisplay();
  }

  reset(){
    this.setMeasureResult(new MeasureMap());
    this.removeMarker();
    this.removeLine();
  }

  private async resetMapDisplay(){
    // le fait de reset les icones etc de la map permet de gérer ou non les events succeptible de poser soucis avec le module
    this.mapService.resetClusters()
    await this.mapService.updateMapDisplay();
  }

  private initClickListener(){
    this.mapService.getMap().on('click', (e: L.LeafletMouseEvent) => {

      const latLng = new LatLng(e.latlng.lat, e.latlng.lng);

      this.setCoordinate(latLng);
      this.addMarker(latLng);
      this.addLine();
      this.calculateDistance();
    });
  }

  private removeClickListener(){
    this.mapService.getMap().off('click');
  }

  private calculateDistance(){
    let distance = undefined;
    let unit: UnitDistance | undefined = undefined;

    if(this.isMeasureCompleted()){
      distance = (this._measureResult().startCoordinate as LatLng).distanceTo(this._measureResult().endCoordinate as LatLng);
       
      if(distance > 0 && distance >= 1000 ){ // convertit en kilomètre sinon en mètre
        distance = distance / 1000; 

        unit = "km";
      }
      else{
        unit = "m";
      }
    }

    this.updateDistanceMeasurResult(distance, unit);
  }

  updateDistanceMeasurResult(distance: number | undefined, unit: UnitDistance | undefined){
    this._measureResult.update((item) => {
      item.distance = distance; 
      item.unitDistance = unit; 

      return item;
    });
  }

  isMeasureCompleted(){
    return this.measureResult().startCoordinate != undefined && this.measureResult().endCoordinate != undefined;
  }

  isFirstMeasureCompleted(){
    return this.measureResult().startCoordinate != undefined && this.measureResult().endCoordinate == undefined;
  }

  private removeMarker(){
    this.measureMarkers.map((item) =>  item.remove());
    this.measureMarkers = [];
  }

  private addMarker(latLng: LatLng){

    if(this.isFirstMeasureCompleted()){
      this.removeMarker();
    }

    const marker = this.markerFactoryService.buildMeasureMarker(this.getCoordinateLetter(), latLng)
      
    this.measureMarkers.push(marker);

    marker.addTo(this.mapService.getMap());
  }

  private addLine(){
    if(this.isMeasureCompleted()){
      this.line = L.polyline([this._measureResult()?.startCoordinate as LatLng, this._measureResult()?.endCoordinate as LatLng], {
          color: '#f4a261',
          weight: 4,
          opacity: 0.85,
          smoothFactor: 1,
          dashArray: '10, 10', // 1px de trait, 10px d'espace
          lineCap: 'round',
        }).addTo(this.mapService.getMap())
    }
    else{
      this.removeLine();
    }
  }

  private removeLine(){
    this.line?.remove();
    this.line = undefined;
  }

  private getCoordinateLetter(){
    if(this.isFirstMeasureCompleted() ){
      return "A";
    }
    else if(this.isMeasureCompleted()){
      return "B";
    }

    return "";
  }

  private setCoordinate(latLng: LatLng){
    let measureResult = this.measureResult();

    // un 3 ème clique fait tout reset la distance et la dernière coordonné
   if(this.isMeasureCompleted()){
      measureResult.startCoordinate = latLng;
      measureResult.endCoordinate = undefined;
    }
    else if(measureResult.startCoordinate == undefined){
      measureResult.startCoordinate = latLng;   
    }
    else if(measureResult.endCoordinate == undefined){
      measureResult.endCoordinate = latLng;
    }

    this.setMeasureResult(measureResult);
  }

  setMeasureResult(value: MeasureMap ){
    this._measureResult.set({...value});
  }
}
