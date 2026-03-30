import { Component, OnInit } from '@angular/core';
import { NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../services/auth.service';
import { QuantityService, Quantity } from '../services/quantity.service';

export type MeasurementType = 'length' | 'weight' | 'temperature' | 'volume';
export type ActionType = 'comparison' | 'conversion' | 'arithmetic';
export type ArithOp = 'same-add' | 'same-subtract' | 'divide';

interface TypeCard {
  type: MeasurementType;
  icon: string;
  label: string;
}

const UNITS: Record<MeasurementType, string[]> = {
  length:      ['FEET', 'INCH', 'YARD', 'CENTIMETERS'],
  weight:      ['KILOGRAM', 'GRAM', 'POUND'],
  temperature: ['CELSIUS', 'FAHRENHEIT', 'KELVIN'],
  volume:      ['LITRE', 'MILLILITRE', 'GALLON'],
};

const UNIT_LABELS: Record<string, string> = {
  FEET: 'Feet', INCH: 'Inch', YARD: 'Yard', CENTIMETERS: 'Centimeters',
  KILOGRAM: 'Kilogram', GRAM: 'Gram', POUND: 'Pound',
  CELSIUS: 'Celsius', FAHRENHEIT: 'Fahrenheit', KELVIN: 'Kelvin',
  LITRE: 'Litre', MILLILITRE: 'Millilitre', GALLON: 'Gallon',
};

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [NgClass, FormsModule],
  templateUrl: './app-main.component.html',
  styleUrls: ['./app-main.component.css']
})
export class AppMainComponent implements OnInit {

  userEmail = '';

  typeCards: TypeCard[] = [
    { type: 'length',      icon: '📏', label: 'Length' },
    { type: 'weight',      icon: '⚖️', label: 'Weight' },
    { type: 'temperature', icon: '🌡️', label: 'Temperature' },
    { type: 'volume',      icon: '🧪', label: 'Volume' },
  ];

  currentType: MeasurementType = 'length';
  currentAction: ActionType = 'comparison';
  currentOp: ArithOp = 'same-add';

  units: string[] = [];
  unitLabels = UNIT_LABELS;

  // Comparison
  cmpVal1 = 1;
  cmpVal2 = 1000;
  cmpUnit1 = '';
  cmpUnit2 = '';
  cmpResult: { html: string; cls: string } | null = null;

  // Conversion
  convVal = 1;
  convSrcUnit = '';
  convTgtUnit = '';
  convResult: { html: string } | null = null;

  // Arithmetic
  arithVal1 = 1;
  arithVal2 = 1;
  arithUnit1 = '';
  arithUnit2 = '';
  arithTargetUnit = '';
  arithResult: { html: string } | null = null;

  globalError = '';
  loading = false;

  get opSymbol(): string {
    const map: Record<ArithOp, string> = { 'same-add': '+', 'same-subtract': '−', 'divide': '÷' };
    return map[this.currentOp];
  }

  get showTargetUnit(): boolean {
    return this.currentOp !== 'divide';
  }

  constructor(
    private auth: AuthService,
    private quantity: QuantityService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.userEmail = this.auth.getEmail();
    this.populateUnits();
  }

  populateUnits(): void {
    this.units = UNITS[this.currentType];
    this.cmpUnit1  = this.units[0];
    this.cmpUnit2  = this.units[1] ?? this.units[0];
    this.convSrcUnit = this.units[0];
    this.convTgtUnit = this.units[1] ?? this.units[0];
    this.arithUnit1  = this.units[0];
    this.arithUnit2  = this.units[1] ?? this.units[0];
    this.arithTargetUnit = this.units[0];
  }

  selectType(type: MeasurementType): void {
    this.currentType = type;
    this.populateUnits();
    this.clearResults();
  }

  selectAction(action: ActionType): void {
    this.currentAction = action;
    this.clearResults();
  }

  selectOp(op: ArithOp): void {
    this.currentOp = op;
    this.clearResults();
  }

  clearResults(): void {
    this.cmpResult   = null;
    this.convResult  = null;
    this.arithResult = null;
    this.globalError = '';
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/']);
  }

  private parseError(err: HttpErrorResponse, fallback: string): string {
    if (err.status === 0) return 'Cannot reach the server. Make sure the API is running.';
    const body = err.error;
    if (typeof body === 'string' && body.trim()) return body.trim();
    if (Array.isArray(body)) return body.map((e: any) => e?.description ?? e).join(' ');
    if (body?.message) return body.message;
    if (body?.title)   return body.title;
    return fallback;
  }

  // ── Comparison ────────────────────────────────────────────────────────────
  runComparison(): void {
    if (isNaN(this.cmpVal1) || isNaN(this.cmpVal2)) {
      this.globalError = 'Please enter valid numbers.'; return;
    }
    this.clearResults();
    this.loading = true;

    const q1: Quantity = { value: this.cmpVal1, unit: this.cmpUnit1 };
    const q2: Quantity = { value: this.cmpVal2, unit: this.cmpUnit2 };

    this.quantity.compare(this.currentType, q1, q2).subscribe({
      next: (data) => {
        const eq = data.areEqual;
        this.cmpResult = {
          html: `<span class="result-value">${eq ? '✓ Equal' : '✗ Not Equal'}</span>
                 <span class="result-label">${data.message ?? ''}</span>`,
          cls: eq ? 'equal' : 'unequal'
        };
      },
      error: (err: HttpErrorResponse) => {
        this.globalError = this.parseError(err, 'Comparison failed.');
        this.loading = false;
      },
      complete: () => { this.loading = false; }
    });
  }

  // ── Conversion ────────────────────────────────────────────────────────────
  runConversion(): void {
    if (isNaN(this.convVal)) {
      this.globalError = 'Please enter a valid number.'; return;
    }
    this.clearResults();
    this.loading = true;

    const src: Quantity = { value: this.convVal, unit: this.convSrcUnit };

    this.quantity.convert(this.currentType, src, this.convTgtUnit).subscribe({
      next: (data) => {
        this.convResult = {
          html: `<span class="result-value">${+data.value.toFixed(6)}
                   <small style="font-size:1rem;font-weight:500">${UNIT_LABELS[data.unit] ?? data.unit}</small>
                 </span>
                 <span class="result-label">${data.message ?? ''}</span>`
        };
      },
      error: (err: HttpErrorResponse) => {
        this.globalError = this.parseError(err, 'Conversion failed.');
        this.loading = false;
      },
      complete: () => { this.loading = false; }
    });
  }

  // ── Arithmetic ─────────────────────────────────────────────────────────────
  runArithmetic(): void {
    if (isNaN(this.arithVal1) || isNaN(this.arithVal2)) {
      this.globalError = 'Please enter valid numbers.'; return;
    }
    this.clearResults();
    this.loading = true;

    const q1: Quantity = { value: this.arithVal1, unit: this.arithUnit1 };
    const q2: Quantity = { value: this.arithVal2, unit: this.arithUnit2 };
    const tgt = this.showTargetUnit && this.arithTargetUnit !== this.arithUnit1
      ? this.arithTargetUnit : undefined;

    const obs$ = this.currentOp === 'divide'
      ? this.quantity.divide(this.currentType, q1, q2)
      : this.currentOp === 'same-add'
        ? this.quantity.add(this.currentType, q1, q2, tgt)
        : this.quantity.subtract(this.currentType, q1, q2, tgt);

    obs$.subscribe({
      next: (data: any) => {
        if (this.currentOp === 'divide') {
          this.arithResult = {
            html: `<span class="result-value">${+data.value.toFixed(6)}</span>
                   <span class="result-label">${data.message ?? ''}</span>`
          };
        } else {
          this.arithResult = {
            html: `<span class="result-value">${+data.value.toFixed(6)}
                     <small style="font-size:1rem;font-weight:500">${UNIT_LABELS[data.unit] ?? data.unit}</small>
                   </span>
                   <span class="result-label">${data.message ?? ''}</span>`
          };
        }
      },
      error: (err: HttpErrorResponse) => {
        this.globalError = this.parseError(err, 'Calculation failed.');
        this.loading = false;
      },
      complete: () => { this.loading = false; }
    });
  }
}
