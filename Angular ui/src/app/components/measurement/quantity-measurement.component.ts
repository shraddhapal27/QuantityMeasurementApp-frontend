import { Component, OnInit } from '@angular/core';
import { CommonModule, DecimalPipe, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { MeasurementService } from '../../services/measurement.service';
import {
  ApiIndexResponse,
  MeasurementType,
  MeasurementTypeConfig,
  OperationType,
  QuantityInputDTO,
  QuantityMeasurementDTO,
} from '../../models';
import { LoadingSpinnerComponent } from '../shared/loading-spinner.component';
import { ErrorBannerComponent } from '../shared/error-banner.component';

@Component({
  selector: 'app-quantity-measurement',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, LoadingSpinnerComponent, ErrorBannerComponent, DecimalPipe, NgClass],
  templateUrl: './quantity-measurement.component.html',
  styleUrls: ['./quantity-measurement.component.css'],
})
export class QuantityMeasurementComponent implements OnInit {
  readonly measurementTypes: Record<MeasurementType, MeasurementTypeConfig> = {
    LengthUnit: {
      label: 'Length',
      units: [
        { value: 'FEET', label: 'Feet' },
        { value: 'INCHES', label: 'Inches' },
        { value: 'YARD', label: 'Yard' },
        { value: 'CENTIMETER', label: 'Centimeter' },
      ],
    },
    WeightUnit: {
      label: 'Weight',
      units: [
        { value: 'KILOGRAM', label: 'Kilogram' },
        { value: 'GRAM', label: 'Gram' },
        { value: 'POUND', label: 'Pound' },
        { value: 'TONNE', label: 'Tonne' },
      ],
    },
    VolumeUnit: {
      label: 'Volume',
      units: [
        { value: 'LITRE', label: 'Litre' },
        { value: 'MILLILITRE', label: 'Millilitre' },
        { value: 'GALLON', label: 'Gallon' },
        { value: 'CUBIC_FEET', label: 'Cubic feet' },
      ],
    },
    TemperatureUnit: {
      label: 'Temperature',
      units: [
        { value: 'CELSIUS', label: 'Celsius' },
        { value: 'FAHRENHEIT', label: 'Fahrenheit' },
        { value: 'KELVIN', label: 'Kelvin' },
      ],
    },
  };

  readonly measurementTypeKeys: MeasurementType[] = ['LengthUnit', 'WeightUnit', 'VolumeUnit', 'TemperatureUnit'];

  readonly operations: { key: OperationType; label: string; helper: string }[] = [
    { key: 'compare', label: 'Compare', helper: 'Check equality across compatible units' },
    { key: 'convert', label: 'Convert', helper: 'Convert one unit into another unit' },
    { key: 'add', label: 'Add', helper: 'Add two compatible quantities' },
    { key: 'subtract', label: 'Subtract', helper: 'Subtract second quantity from first' },
    { key: 'divide', label: 'Divide', helper: 'Divide first quantity by second quantity' },
  ];

  selectedType: MeasurementType = 'LengthUnit';
  selectedOperation: OperationType = 'compare';

  value1: number | null = 1;
  value2: number | null = 1;
  unit1 = 'FEET';
  unit2 = 'INCHES';

  apiIndex: ApiIndexResponse | null = null;
  latestResult: QuantityMeasurementDTO | null = null;
  operationHistory: QuantityMeasurementDTO[] = [];
  typeHistory: QuantityMeasurementDTO[] = [];
  errorHistory: QuantityMeasurementDTO[] = [];
  operationCount: number | null = null;

  isBusy = false;
  historyLoading = false;
  errorMessage: string | null = null;

  constructor(
    public authService: AuthService,
    private measurementService: MeasurementService
  ) {}

  ngOnInit(): void {
    this.resetUnitsForType();
    this.loadApiIndex();
    this.loadHistoryPanels();

    if (this.authService.token && !this.authService.user) {
      this.authService.fetchCurrentUser().subscribe({ error: () => {} });
    }
  }

  get currentUnits() {
    return this.measurementTypes[this.selectedType].units;
  }

  get showSecondValue(): boolean {
    return this.selectedOperation !== 'convert';
  }

  get heroMetric(): string {
    return this.operationCount === null ? '—' : `${this.operationCount}`;
  }

  selectType(type: MeasurementType): void {
    this.selectedType = type;
    this.resetUnitsForType();
    this.latestResult = null;
    this.errorMessage = null;
    this.loadHistoryPanels();
  }

  selectOperation(operation: OperationType): void {
    this.selectedOperation = operation;
    this.errorMessage = null;
    this.latestResult = null;
    if (operation === 'convert') {
      this.value2 = 0;
    }
    this.loadHistoryPanels();
  }

  runOperation(): void {
    if (this.value1 === null || this.unit1 === '' || this.unit2 === '') {
      this.errorMessage = 'Please fill the first value and both units.';
      return;
    }

    if (this.selectedOperation !== 'convert' && this.value2 === null) {
      this.errorMessage = 'Please enter the second value.';
      return;
    }

    const payload: QuantityInputDTO = {
      thisQuantityDTO: {
        value: Number(this.value1),
        unit: this.unit1,
        measurementType: this.selectedType,
      },
      thatQuantityDTO: {
        value: this.selectedOperation === 'convert' ? 0 : Number(this.value2),
        unit: this.unit2,
        measurementType: this.selectedType,
      },
    };

    this.isBusy = true;
    this.errorMessage = null;

    const request$ =
      this.selectedOperation === 'compare'
        ? this.measurementService.compare(payload)
        : this.selectedOperation === 'convert'
        ? this.measurementService.convert(payload)
        : this.selectedOperation === 'add'
        ? this.measurementService.add(payload)
        : this.selectedOperation === 'subtract'
        ? this.measurementService.subtract(payload)
        : this.measurementService.divide(payload);

    request$.subscribe({
      next: (result) => {
        this.isBusy = false;
        this.latestResult = result;
        this.loadHistoryPanels();
      },
      error: (err) => {
        this.isBusy = false;
        this.latestResult = null;
        this.errorMessage = err.message || 'Request failed.';
        this.loadHistoryPanels();
      },
    });
  }

  loadApiIndex(): void {
    this.measurementService.getApiIndex().subscribe({
      next: (data) => (this.apiIndex = data),
      error: (err) => (this.errorMessage = err.message || 'Could not load API index.'),
    });
  }

  loadHistoryPanels(): void {
    this.historyLoading = true;
    forkJoin({
      operationHistory: this.measurementService.getHistoryByOperation(this.selectedOperation),
      typeHistory: this.measurementService.getHistoryByType(this.selectedType),
      errorHistory: this.measurementService.getErroredHistory(),
      operationCount: this.measurementService.getOperationCount(this.selectedOperation),
    }).subscribe({
      next: (data) => {
        this.historyLoading = false;
        this.operationHistory = data.operationHistory.slice().reverse();
        this.typeHistory = data.typeHistory.slice().reverse();
        this.errorHistory = data.errorHistory.slice().reverse();
        this.operationCount = data.operationCount;
      },
      error: () => {
        this.historyLoading = false;
      },
    });
  }

  logout(): void {
    this.authService.logout().subscribe();
  }

  private resetUnitsForType(): void {
    const units = this.measurementTypes[this.selectedType].units;
    this.unit1 = units[0].value;
    this.unit2 = units[1]?.value ?? units[0].value;
    this.value1 = 1;
    this.value2 = this.selectedOperation === 'convert' ? 0 : 1;
  }
}
