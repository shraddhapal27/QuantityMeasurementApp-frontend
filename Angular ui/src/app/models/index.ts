export type MeasurementType = 'LengthUnit' | 'WeightUnit' | 'VolumeUnit' | 'TemperatureUnit';
export type OperationType = 'compare' | 'convert' | 'add' | 'subtract' | 'divide';

export interface QuantityDTO {
  value: number;
  unit: string;
  measurementType: MeasurementType;
}

export interface QuantityInputDTO {
  thisQuantityDTO: QuantityDTO;
  thatQuantityDTO: QuantityDTO;
}

export interface QuantityMeasurementDTO {
  thisValue: number;
  thisUnit: string;
  thisMeasurementType: string;
  thatValue?: number;
  thatUnit?: string;
  thatMeasurementType?: string;
  operation: string;
  resultString?: string;
  resultValue: number;
  resultUnit?: string;
  resultMeasurementType?: string;
  errorMessage?: string;
  error: boolean;
}

export interface UserInfo {
  id?: number;
  name: string;
  email: string;
  pictureUrl?: string;
  role?: string;
  active?: boolean;
  createdAt?: string;
}

export interface ApiIndexResponse {
  application: string;
  version: string;
  status: string;
  timestamp: string;
  operations: Record<string, string>;
  history: Record<string, string>;
  measurementTypes: Record<string, string>;
  links: Record<string, string>;
}

export interface UnitOption {
  value: string;
  label: string;
}

export interface MeasurementTypeConfig {
  label: string;
  units: UnitOption[];
}
