import {Component,inject,OnInit,signal} from '@angular/core';
import {ReactiveFormsModule,FormBuilder,Validators} from '@angular/forms';
import {ActivatedRoute,Router,RouterLink} from '@angular/router';
import {TripDataService,apiMessage} from '../services/trip-data.service';
@Component({selector:'app-trip-form',imports:[ReactiveFormsModule,RouterLink],templateUrl:'./trip-form.html'})
export class TripForm implements OnInit {
  private api = inject(TripDataService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  readonly code = this.route.snapshot.paramMap.get('code');
  readonly error=signal('');
  readonly loading=signal(Boolean(this.code));
  readonly saving=signal(false);
  readonly ready=signal(!this.code);
  readonly form = inject(FormBuilder).nonNullable.group({
    code:['',[Validators.required,Validators.pattern(/^[A-Za-z0-9-]{3,16}$/)]],
    name:['',[Validators.required,Validators.maxLength(100)]],
    length:['',[Validators.required,Validators.maxLength(30)]],
    start:['',Validators.required],
    resort:['',[Validators.required,Validators.maxLength(100)]],
    perPerson:['',[Validators.required,Validators.pattern(/^\$?\d+(\.\d{2})?$/)]],
    image:['reef1.jpg',[Validators.required,Validators.pattern(/^[A-Za-z0-9_-]+\.(png|jpe?g|webp)$/i)]],
    description:['',[Validators.required,Validators.maxLength(500)]],
    details:['',Validators.maxLength(1200)]
  });
  ngOnInit() {
    if (!this.code) return;
    this.api.get(this.code).subscribe({
      next: trip => {
        this.form.patchValue({...trip,start:trip.start.slice(0,10),details:trip.details ?? ''});
        this.form.controls.code.disable();
        this.ready.set(true);
        this.loading.set(false);
      },
      error:e=>{this.error.set(apiMessage(e,'Could not load the trip.'));this.loading.set(false);}
    });
  }
  save() {
    if(!this.ready() || this.saving()) return;
    this.form.markAllAsTouched();
    if(this.form.invalid) return;
    this.error.set('');
    this.saving.set(true);
    const trip=this.form.getRawValue();
    trip.code = trip.code.trim().toUpperCase();
    const result=this.code ? this.api.update(trip) : this.api.add(trip);
    result.subscribe({
      next: saved => {this.router.navigate(['/'],{state:{notice:(this.code?'Updated: ':'Added: ')+saved.name+' ('+saved.code+').'}});},
      error:e=>{this.error.set(apiMessage(e,'The trip was not saved. Try again.'));this.saving.set(false);}
    });
  }
}
