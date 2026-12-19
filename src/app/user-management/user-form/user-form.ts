import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
}

export type UserFormMode = 'add' | 'edit' | 'view';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-form.html',
  styleUrl: './user-form.scss',
})
export class UserForm implements OnInit {
  @Input() mode: UserFormMode = 'add';
  @Input() user: UserRecord | null = null;

  readonly form;

  constructor(
    private fb: FormBuilder,
    public activeModal: NgbActiveModal,
  ) {
    this.form = this.fb.nonNullable.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      role: ['User', Validators.required],
      status: ['Active', Validators.required],
    });
  }

  ngOnInit(): void {
    if (this.user) {
      this.form.patchValue({
        name: this.user.name,
        email: this.user.email,
        role: this.user.role,
        status: this.user.status,
      });
    }

    if (this.mode === 'view') {
      this.form.disable();
    }
  }

  get title(): string {
    if (this.mode === 'edit') return 'Edit User';
    if (this.mode === 'view') return 'View User';
    return 'Add User';
  }

  get submitLabel(): string {
    return this.mode === 'edit' ? 'Save Changes' : 'Add User';
  }

  submit(): void {
    if (this.mode === 'view') {
      this.activeModal.dismiss();
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.activeModal.close(this.form.getRawValue());
  }
}
