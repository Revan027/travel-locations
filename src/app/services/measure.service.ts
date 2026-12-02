import { Injectable, signal } from '@angular/core';
import { MeasureMap, UnitDistance } from '../models/MeasureMap';
import { MapService } from './map.service';
import { LatLng, Marker } from 'leaflet';
import { MarkerFactoryService } from './marker-factory.service';


@Injectable({
  providedIn: 'root',
})
export class MeasureService {
  
  _isActiveModuleMeasure = signal<boolean | undefined>(undefined); 
  _measureResult = signal<MeasureMap>(new MeasureMap());

  isActiveModuleMeasure = this._isActiveModuleMeasure.asReadonly();
  measureResult = this._measureResult.asReadonly();

  private measureMarkers: Marker<any>[] = [];

  constructor(private mapService: MapService, private markerFactoryService: MarkerFactoryService) {}

  init(){
    this.setIsActiveModuleMeasure(true);

    this.initClickListener();
  }

  close(){
    this.reset();

    this.removeClickListener();

    this.setIsActiveModuleMeasure(false);
  }

  reset(){
    this.setMeasureResult(new MeasureMap());
    this.removeMarker();
  }

  private initClickListener(){
    this.mapService.getMap().on('click', (e: L.LeafletMouseEvent) => {
      const latLng = new LatLng(e.latlng.lat, e.latlng.lng);

      this.setCoordinate(latLng);

      this.addMarker(latLng);

      // si on a bien le flux des coordonné on calcul la distance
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

        unit = "km"
      }
      else{
        unit = "m"
      }
    }

    this.updateDistanceMeasurResult(distance, unit);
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

  setIsActiveModuleMeasure(value: boolean){
    this._isActiveModuleMeasure.set(value);
  }

  setMeasureResult(value: MeasureMap ){
    this._measureResult.set({...value});
  }

  updateDistanceMeasurResult(distance: number | undefined, unit: UnitDistance | undefined){
    this._measureResult.update((item) => {
      item.distance = distance; 
      item.unitDistance = unit; 

      return item;
    });
  }
}
