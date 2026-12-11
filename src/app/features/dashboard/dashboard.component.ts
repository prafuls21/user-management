// src/app/features/dashboard/dashboard.component.ts
import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { Observable, map } from 'rxjs';
import { UserService } from '../../core/services/user.service';
import { User } from '../../core/interfaces/user.interface';
import { ActiveUserPipe } from '../../core/pipes/active-user.pipe';

export interface UserStats {
  total: number;
  active: number;
  inactive: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [AsyncPipe, MatCardModule, MatGridListModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {
  private userService = inject(UserService);
  private activeUserPipe = new ActiveUserPipe();

  stats$: Observable<UserStats> = this.userService.getUsers().pipe(map(users => this.toStats(users)));

  private toStats(users: User[]): UserStats {
    return {
      total: users.length,
      active: this.activeUserPipe.transform(users, true).length,
      inactive: this.activeUserPipe.transform(users, false).length
    };
  }
}
