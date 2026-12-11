// src/app/app.component.ts
import { Component, effect, inject, signal, viewChild } from '@angular/core';
import { RouterModule, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ThemePalette } from '@angular/material/core';
import { LoadingService } from './core/services/loading.service';
import { AuthService } from './core/services/auth.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

const DARK_MODE_KEY = 'um_dark_mode';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatSidenavModule,
    MatListModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    RouterModule
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'User Management Dashboard';
  loadingService = inject(LoadingService);
  auth = inject(AuthService);
  darkMode = signal(localStorage.getItem(DARK_MODE_KEY) === 'true');
  palette = signal<ThemePalette>('primary');
  sidenav = viewChild.required(MatSidenav);

  constructor() {
    effect(() => {
      document.body.classList.toggle('dark-theme', this.darkMode());
      localStorage.setItem(DARK_MODE_KEY, String(this.darkMode()));
      this.palette.set(this.darkMode() ? 'accent' : 'primary');
    });

    effect(() => {
      if (!this.auth.isAuthenticated()) {
        this.sidenav().close();
      }
    });
  }

  toggleDarkMode() {
    this.darkMode.update(mode => !mode);
  }

  logout() {
    this.auth.logout();
  }
}
