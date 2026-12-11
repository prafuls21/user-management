// src/app/features/user-list/user-list.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { User } from '../../core/interfaces/user.interface';
import { HighlightDirective } from '../../core/directives/highlight.directive';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule } from '@angular/forms';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { filter, switchMap } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { ConfirmDialogService } from '../../core/dialogs/confirm-dialog/confirm-dialog.service';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    MatIconModule,
    HighlightDirective,
    MatTooltipModule,
    FormsModule,
    MatSlideToggleModule
  ],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.scss'
})
export class UserListComponent implements OnInit {
  private userService = inject(UserService);
  private router = inject(Router);
  private notifications = inject(NotificationService);
  private confirmDialog = inject(ConfirmDialogService);
  auth = inject(AuthService);

  displayedColumns: string[] = ['username', 'email', 'mobile', 'address', 'active', 'actions'];
  dataSource: User[] = [];
  filteredData: User[] = [];
  searchTerm = '';
  showActiveOnly = false;

  // Pagination
  pageSize = 5;
  pageIndex = 0;
  pageSizeOptions = [5, 10, 25];

  // Sort
  sortActive: keyof User | '' = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.userService.getUsers().subscribe(users => {
      this.dataSource = users;
      this.applyFilters();
    });
  }

  applyFilters() {
    let result = [...this.dataSource];

    // Apply search filter
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      result = result.filter(user =>
        user.username.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        user.address.toLowerCase().includes(term) ||
        user.mobile.toString().includes(term)
      );
    }

    // Apply active filter
    if (this.showActiveOnly) {
      result = result.filter(user => user.active);
    }

    // Apply sorting
    const sortKey = this.sortActive;
    if (sortKey) {
      const direction = this.sortDirection === 'asc' ? 1 : -1;
      result.sort((a, b) => {
        const valueA = a[sortKey];
        const valueB = b[sortKey];
        const comparison = typeof valueA === 'string' && typeof valueB === 'string'
          ? valueA.localeCompare(valueB)
          : Number(valueA) - Number(valueB);
        return comparison * direction;
      });
    }

    this.filteredData = result;
  }

  onSearchChange() {
    this.pageIndex = 0;
    this.applyFilters();
  }

  onToggleChange() {
    this.pageIndex = 0;
    this.applyFilters();
  }

  onSortChange(sort: Sort) {
    this.sortActive = sort.direction ? sort.active as keyof User : '';
    this.sortDirection = sort.direction || 'asc';
    this.applyFilters();
  }

  onPageChange(event: PageEvent) {
    this.pageSize = event.pageSize;
    this.pageIndex = event.pageIndex;
  }

  getPaginatedData() {
    const startIndex = this.pageIndex * this.pageSize;
    return this.filteredData.slice(startIndex, startIndex + this.pageSize);
  }

  viewUser(id: string) {
    this.router.navigate(['/users', id]);
  }

  editUser(id: string) {
    this.router.navigate(['/users', id, 'edit']);
  }

  deleteUser(user: User) {
    this.confirmDialog.confirm({
      title: 'Delete user',
      message: `Are you sure you want to delete "${user.username}"? This cannot be undone.`,
      confirmText: 'Delete'
    }).pipe(
      filter(Boolean),
      switchMap(() => this.userService.deleteUser(user.userid))
    ).subscribe(() => {
      this.notifications.success(`User "${user.username}" deleted`);
      this.loadUsers();
    });
  }

  addUser() {
    this.router.navigate(['/users', 'new', 'edit']);
  }
}