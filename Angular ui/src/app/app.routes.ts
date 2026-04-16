import { Routes } from '@angular/router';
import { LoginComponent } from './components/auth/login.component';
import { QuantityMeasurementComponent } from './components/measurement/quantity-measurement.component';

export const routes: Routes = [
  { path: '', redirectTo: 'measurement', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'measurement', component: QuantityMeasurementComponent },
  { path: '**', redirectTo: 'measurement' },
];
