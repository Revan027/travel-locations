import { DecimalPipe } from '@angular/common';
import { Component, Signal } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { MeasureMap } from 'src/app/models/MeasureMap';
import { MapService } from 'src/app/services/map.service';
import { MeasureService } from 'src/app/services/measure.service';


@Component({
  standalone: true,
  imports: [IonicModule, DecimalPipe],
  selector: 'app-measure-modal',
  templateUrl: 'measure-modal.component.html',
  styleUrls: ['measure-modal.component.scss'],
})
export class MeasureModalComponent {
  isActiveModuleMeasure: Signal<boolean | undefined>;
  measureResult: Signal<MeasureMap>;

  constructor(private measureService: MeasureService, private mapService: MapService) {
    this.isActiveModuleMeasure = this.mapService.isActiveModuleMeasure;
    this.measureResult = this.measureService.measureResult;
  }

  onRemoveResult(){
    this.measureService.reset()
  }

  onDisabledCreationLocation(){
    this.measureService.close();

    // supprimer les icones et les listeners, reset le signal du model
  }
}
