import { Component, HostListener, Signal, signal, WritableSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { PhotonKomootFeature, PhotonKomootResult } from 'src/app/models/PhotonKomootResult';
import { Position } from 'src/app/models/Position';
import { MapService } from 'src/app/services/map.service';
import { PhotonKomootService } from 'src/app/services/photon-komoot.service';
import { LoaderComponent } from '../loader.component';

@Component({
  standalone: true,
  imports: [IonicModule],
  selector: 'app-measure-modal',
  templateUrl: 'measure-modal.component.html',
  styleUrls: ['measure-modal.component.scss'],
})
export class MeasureModalComponent {
  

  constructor(private mapService: MapService, private photonKomootService: PhotonKomootService) {

  }

  ngOnInit() {
  }

 
}
