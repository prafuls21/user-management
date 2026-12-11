// src/app/core/services/loading.service.ts
import { Injectable, computed, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private pending = signal(0);

  readonly loading = computed(() => this.pending() > 0);

  show() {
    this.pending.update(count => count + 1);
  }

  hide() {
    this.pending.update(count => Math.max(0, count - 1));
  }
}
