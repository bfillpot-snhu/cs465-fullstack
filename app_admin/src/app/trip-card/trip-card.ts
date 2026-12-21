import {Component,output,input} from '@angular/core';
import {DatePipe,CurrencyPipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {Trip} from '../models/trip';
@Component({selector:'app-trip-card',imports:[RouterLink,DatePipe,CurrencyPipe],templateUrl:'./trip-card.html'})
export class TripCard {
  trip = input.required<Trip>();
  remove = output<string>();
  price() {return Number(this.trip().perPerson.replace('$',''));}
}
