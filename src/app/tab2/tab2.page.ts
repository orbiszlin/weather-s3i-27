import {ChangeDetectorRef, Component, inject, OnInit, viewChild} from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardContent,
  IonCardTitle,
  IonCardSubtitle, IonSearchbar, IonList, IonItem, IonIcon
} from '@ionic/angular';
import {ExploreContainerComponent} from '../explore-container/explore-container.component';
import {Place} from "../models/place.model";
import {Weather} from "../utils/services/weather/weather";
import {AsyncPipe} from "@angular/common";
import {Observable, of} from "rxjs";
import {Geocoding} from "../utils/services/geocoding/geocoding";
import {GeoPlace} from "../models/geo-place.model";
import {addIcons} from "ionicons";
import {addCircle, addCircleOutline} from "ionicons/icons";
import {Storage} from "../utils/services/storage/storage";

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, ExploreContainerComponent, IonCard, IonCardContent, IonCardTitle, IonCardSubtitle, AsyncPipe, IonSearchbar, IonList, IonItem, IonIcon]
})
export class Tab2Page implements OnInit {

  private weatherService = inject(Weather)
  private geocodingService = inject(Geocoding)
  private storage = inject(Storage)
  private changeDetector = inject(ChangeDetectorRef)

  protected searchbarElement = viewChild<IonSearchbar>('searchbar')

  private geoPoints: { lat: number, lon: number }[] = [];

  protected searchedPlaces$: Observable<GeoPlace[]> = of()
  /**
   * @deprecated
   * @protected
   */
  protected place$ = this.weatherService.getWeather$(50.087999, 14.420999)

  protected places$: Observable<Place>[] = [];

  constructor() {
    addIcons({
      addCircleOutline
    })
  }

  async ngOnInit(): Promise<void> {
    // get data from storage
    this.geoPoints = await this.storage.get<{ lat: number, lon: number }[]>('places-geopoints') ?? []

    this.geoPoints.forEach(point => {
      this.places$.push(this.weatherService.getWeather$(point.lat, point.lon))
    })

    this.changeDetector.detectChanges()
  }

  protected searchGeo(event: any) {
    const query = event.target.value;

    if (!query) {
      return;
    }

    this.searchedPlaces$ = this.geocodingService.geocode(query);
    /*
    this.geocodingService.geocode(query).subscribe(data => {
      console.log(data)
    })*/
  }

  addToFavorite(geoPlace: GeoPlace) {
    // clear search
    this.searchbarElement()!.value = null
    this.searchedPlaces$ = of([]);
    // add new geopoint
    this.geoPoints.push({
      lat: geoPlace.lat,
      lon: geoPlace.lon
    });
    // save all Geopoints to storage
    void this.storage.set('places-geopoints', this.geoPoints)
    this.places$.push(this.weatherService.getWeather$(geoPlace.lat, geoPlace.lon))
  }
}
