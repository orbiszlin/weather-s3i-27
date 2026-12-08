import {Component, inject, OnInit, viewChild} from '@angular/core';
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

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, ExploreContainerComponent, IonCard, IonCardContent, IonCardTitle, IonCardSubtitle, AsyncPipe, IonSearchbar, IonList, IonItem, IonIcon]
})
export class Tab2Page implements OnInit {

  private weatherService = inject(Weather)
  private geocodingService = inject(Geocoding)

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

  ngOnInit(): void {
    // TODO: načtu z persizstentní paměti
    this.geoPoints.forEach(point => {
      this.places$.push(this.weatherService.getWeather$(point.lat, point.lon))
    })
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
    // clear vyhledávání
    this.searchbarElement()!.value = null
    this.searchedPlaces$ = of([]);
    // TODO: uložím do perzistentní paměti
    this.places$.push(this.weatherService.getWeather$(geoPlace.lat, geoPlace.lon))
  }
}
