import { Component, AfterViewInit, NgZone } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment';

declare var google: any;

@Component({
  selector: 'app-map',
  templateUrl: './map.page.html',
  styleUrls: ['./map.page.scss'],
  standalone: false
})
export class MapPage implements AfterViewInit {
  map: any;
  directionsService: any;
  directionsRenderer: any;
  routeInfo: any;
  searchQuery: string = '';
  suggestions: any[] = [];
  autocompleteService: any;

  constructor(
    private afAuth: AngularFireAuth,
    private router: Router,
    private ngZone: NgZone
  ) {}

  ngAfterViewInit() {
    this.loadMap();
  }

  loadMap() {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${environment.googleMapsKey}&libraries=places`;
    document.body.appendChild(script);

    script.onload = () => {
      this.initMap();
    };
  }

  initMap() {
    navigator.geolocation.getCurrentPosition((position) => {
      const current = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };

      this.map = new google.maps.Map(document.getElementById('map'), {
        center: current,
        zoom: 15,
      });

      new google.maps.Marker({
        position: current,
        map: this.map,
        title: 'Tu ubicación actual',
      });

      this.directionsService = new google.maps.DirectionsService();
      this.directionsRenderer = new google.maps.DirectionsRenderer();
      this.directionsRenderer.setMap(this.map);

      this.autocompleteService = new google.maps.places.AutocompleteService();
    });
  }

  // ✅ Actualiza sugerencias mientras escribe
  updateSuggestions() {
    if (!this.searchQuery || this.searchQuery.length < 3) {
      this.suggestions = [];
      return;
    }

    this.autocompleteService.getPlacePredictions(
      { input: this.searchQuery },
      (predictions: any[], status: any) => {
        if (status === google.maps.places.PlacesServiceStatus.OK) {
          this.ngZone.run(() => {
            this.suggestions = predictions;
          });
        }
      }
    );
  }

  // ✅ Cuando elige una sugerencia
  selectSuggestion(suggestion: any) {
    this.suggestions = [];
    this.searchQuery = suggestion.description;

    const placesService = new google.maps.places.PlacesService(this.map);
    placesService.getDetails(
      { placeId: suggestion.place_id, fields: ['geometry'] },
      (place: any, status: any) => {
        if (status === google.maps.places.PlacesServiceStatus.OK) {
          const destination = place.geometry.location;
          this.calculateRoute(destination);
        }
      }
    );
  }

  // ✅ Buscar manualmente (botón Buscar)
  onSearch() {
    if (!this.searchQuery.trim()) return;

    const service = new google.maps.places.PlacesService(this.map);
    const request = {
      query: this.searchQuery,
      fields: ['name', 'geometry'],
    };

    service.findPlaceFromQuery(request, (results: any, status: any) => {
      if (status === google.maps.places.PlacesServiceStatus.OK && results[0]) {
        const destination = results[0].geometry.location;
        this.calculateRoute(destination);
      }
    });
  }

  calculateRoute(destination: any) {
    navigator.geolocation.getCurrentPosition((position) => {
      const origin = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };

      const request = {
        origin: origin,
        destination: destination,
        travelMode: google.maps.TravelMode.DRIVING,
      };

      this.directionsService.route(request, (result: any, status: any) => {
        if (status === 'OK') {
          this.ngZone.run(() => {
            this.directionsRenderer.setDirections(result);
            const route = result.routes[0].legs[0];
            this.routeInfo = {
              distance: route.distance.text,
              duration: route.duration.text,
            };
          });
        } else {
          alert('No se pudo calcular la ruta');
        }
      });
    });
  }

  logout() {
    this.afAuth.signOut();
    this.router.navigate(['/login']);
  }
}
