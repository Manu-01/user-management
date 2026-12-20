import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, Input, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Observable, catchError, finalize, map, of, switchMap, timer } from 'rxjs';
import { UserRequest, UserResponse, UserService } from '../user.service';

export type UserFormMode = 'add' | 'edit' | 'view';

function notBlankValidator(control: AbstractControl): ValidationErrors | null {
  const value = String(control.value ?? '');
  return value.trim().length > 0 ? null : { required: true };
}

function optionalLengthValidator(min: number, max: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = String(control.value ?? '').trim();
    if (!value) {
      return null;
    }
    if (value.length < min || value.length > max) {
      return { phoneLength: { min, max } };
    }
    return null;
  };
}

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-form.html',
  styleUrl: './user-form.scss',
})
export class UserForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  readonly activeModal = inject(NgbActiveModal);

  @Input() mode: UserFormMode = 'add';
  @Input() user: UserResponse | null = null;

  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.group({
    firstName: ['', [Validators.required, notBlankValidator]],
    lastName: ['', [Validators.required, notBlankValidator]],
    email: [
      '',
      [Validators.required, Validators.email],
      [this.emailAvailableValidator()],
    ],
    phone: ['', [optionalLengthValidator(10, 15)]],
    age: [null as number | null, [Validators.required, Validators.min(18)]],
  });

  ngOnInit(): void {
    this.form.statusChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.cdr.markForCheck());

    if (this.user) {
      this.form.patchValue(
        {
          firstName: this.user.firstName,
          lastName: this.user.lastName,
          email: this.user.email,
          phone: this.user.phone ?? '',
          age: this.user.age,
        },
        { emitEvent: false },
      );
    }

    if (this.mode === 'view') {
      this.form.disable({ emitEvent: false });
    }
  }

  get title(): string {
    if (this.mode === 'edit') return 'Edit User';
    if (this.mode === 'view') return 'View User';
    return 'Add User';
  }

  get submitLabel(): string {
    if (this.saving()) {
      return this.mode === 'edit' ? 'Saving...' : 'Adding...';
    }
    return this.mode === 'edit' ? 'Save Changes' : 'Add User';
  }

  submit(): void {
    if (this.mode === 'view') {
      this.activeModal.dismiss();
      return;
    }

    if (this.saving() || this.form.pending) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }

    const raw = this.form.getRawValue();
    const trimmedPhone = String(raw.phone ?? '').trim();
    const payload: UserRequest = {
      firstName: String(raw.firstName ?? '').trim(),
      lastName: String(raw.lastName ?? '').trim(),
      email: String(raw.email ?? '').trim(),
      phone: trimmedPhone.length > 0 ? trimmedPhone : null,
      age: Number(raw.age),
    };

    this.saving.set(true);
    this.errorMessage.set(null);

    const request$ =
      this.mode === 'edit' && this.user
        ? this.userService.updateUser(this.user.id, payload)
        : this.userService.createUser(payload);

    request$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({
        next: (savedUser) => this.activeModal.close(savedUser),
        error: (err) => {
          const message =
            err?.error?.message ||
            (typeof err?.error === 'string' && err.error.trim()) ||
            err?.error?.error ||
            'Failed to save user. Please try again.';
          this.errorMessage.set(message);
        },
      });
  }

  private emailAvailableValidator(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (this.mode === 'view') {
        return of(null);
      }

      const value = String(control.value ?? '').trim();
      if (!value || Validators.email(control)) {
        return of(null);
      }

      if (this.mode === 'edit' && this.user && value === this.user.email) {
        return of(null);
      }

      return timer(350).pipe(
        switchMap(() => this.userService.checkEmail(value)),
        map((isAvailable) => (isAvailable ? null : { emailTaken: true })),
        catchError(() => of(null)),
      );
    };
  }
}
