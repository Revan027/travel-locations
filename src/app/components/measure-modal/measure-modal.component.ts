import { Component, Signal } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { MapService } from 'src/app/services/map.service';


@Component({
  standalone: true,
  imports: [IonicModule],
  selector: 'app-measure-modal',
  templateUrl: 'measure-modal.component.html',
  styleUrls: ['measure-modal.component.scss'],
})
export class MeasureModalComponent {
  isActiveModuleMeasure: Signal<boolean | undefined>;

  constructor(private mapService: MapService) {
    this.isActiveModuleMeasure = this.mapService.isActiveModuleMeasure;
  }

  onDisabledCreationLocation(){
    this.mapService.setIsActiveModuleMeasure(false);
  }
}
