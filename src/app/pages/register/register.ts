import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

function mustMatch(password: string, confirmPassword: string) {
  return (formGroup: AbstractControl) => {
    const pass = formGroup.get(password);
    const confirm = formGroup.get(confirmPassword);
    if (pass && confirm && pass.value !== confirm.value) {
      confirm.setErrors({ mustMatch: true });
    } else {
      confirm?.setErrors(null);
    }
  };
}

@Component({
  selector: 'app-register',
  standalone: false,
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  registerForm: FormGroup;
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group(
      {
        name: ['', [Validators.required, Validators.minLength(3)]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', Validators.required],
      },
      { validators: mustMatch('password', 'confirmPassword') }
    );
  }

  register() {
    if (this.registerForm.valid) {
      const { name, email, password } = this.registerForm.value;
      this.authService.register({ name, email, password, role: 'user' }).subscribe({
        next: () => {
          this.router.navigate(['/login'], {
            state: { message: 'Account created! Please log in' },
          });
        },
        error: (err) => console.log('register error', err),
      });
    }
  }
}