// src/app/features/user-edit/user-edit.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { NotificationService } from '../../core/services/notification.service';
import { User } from '../../core/interfaces/user.interface';

@Component({
  selector: 'app-user-edit',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatSlideToggleModule
  ],
  templateUrl: './user-edit.component.html',
  styleUrl: './user-edit.component.scss'
})
export class UserEditComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private userService = inject(UserService);
  private notifications = inject(NotificationService);

  isNewUser = false;
  userId: string | null = null;
  saving = false;

  userForm = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    mobile: ['', [Validators.required, Validators.pattern(/^[0-9]{10,15}$/)]],
    address: ['', Validators.required],
    active: [true]
  });

  ngOnInit() {
    this.isNewUser = this.route.snapshot.url.some(segment => segment.path === 'new');
    this.userId = this.isNewUser ? null : this.route.snapshot.paramMap.get('id');

    if (this.userId) {
      this.loadUser(this.userId);
    }
  }

  loadUser(id: string) {
    this.userService.getUserById(id).subscribe({
      next: (user) => {
        this.userForm.patchValue({
          username: user.username,
          email: user.email,
          mobile: user.mobile.toString(),
          address: user.address,
          active: user.active
        });
      },
      error: () => this.router.navigate(['/users'])
    });
  }

  onSubmit() {
    if (this.userForm.invalid || this.saving) return;

    const { mobile, ...rest } = this.userForm.getRawValue();
    const userData: Omit<User, 'userid'> = { ...rest, mobile: Number(mobile) };
    const request$ = this.isNewUser
      ? this.userService.addUser(userData)
      : this.userService.updateUser({ ...userData, userid: this.userId! });

    this.saving = true;
    request$.subscribe({
      next: (user) => {
        this.saving = false;
        this.notifications.success(`User "${user.username}" ${this.isNewUser ? 'created' : 'updated'}`);
        this.router.navigate(['/users']);
      },
      error: () => this.saving = false
    });
  }

  onCancel() {
    this.router.navigate(['/users']);
  }
}
