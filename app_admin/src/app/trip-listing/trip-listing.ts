import {Component,inject,OnInit,signal} from '@angular/core';
import {Router,RouterLink} from '@angular/router';
import {TripCard} from '../trip-card/trip-card';
import {Trip} from '../models/trip';
import {TripDataService,apiMessage} from '../services/trip-data.service';
@Component({selector:'app-trip-listing',imports:[RouterLink,TripCard],templateUrl:'./trip-listing.html'})
export class TripListing implements OnInit {
  private service = inject(TripDataService);
  private router = inject(Router);
  trips = signal<Trip[]>([]);
  error = signal('');
  notice = signal('');
  loading = signal(true);
  busy = signal(false);
  pendingDelete = signal('');
  ngOnInit() {this.notice.set(history.state.notice ?? '');this.refresh();}
  refresh() {
    this.loading.set(true);
    this.error.set('');
    this.service.list().subscribe({
      next: trips => {this.trips.set(trips);this.loading.set(false);},
      error: e => {this.error.set(apiMessage(e,'Could not load trips. Try again.'));this.loading.set(false);}
    });
  }
  confirmDelete() {
    const code=this.pendingDelete();
    if(!code || this.busy()) return;
    this.busy.set(true);
    this.service.remove(code).subscribe({
      next:()=>{this.notice.set('Trip deleted.');this.pendingDelete.set('');this.busy.set(false);this.refresh();},
      error:e=>{this.error.set(apiMessage(e,'Could not delete the trip.'));this.busy.set(false);}
    });
  }
}
