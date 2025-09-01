import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil, switchMap, startWith, of } from 'rxjs';
import { UserService } from '../../services/user.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss']
})
export class UsersComponent implements OnInit, OnDestroy {
  users: User[] = [];
  filteredUsers: User[] = [];
  searchControl = new FormControl('');
  isLoading = true;
  isSearching = false;
  private destroy$ = new Subject<void>();

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadUsers();
    this.setupSearch();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadUsers(): void {
    this.userService.getUsers()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.users = response.users;
          this.filteredUsers = this.users;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Failed to load users:', error);
          this.isLoading = false;
        }
      });
  }

  setupSearch(): void {
    this.searchControl.valueChanges.pipe(
      startWith(''),
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$),
      switchMap(searchTerm => {
        if (!searchTerm || searchTerm.trim() === '') {
          return of(this.users);
        }

        this.isSearching = true;
        return this.userService.searchUsers(searchTerm.trim());
      })
    ).subscribe({
      next: (result) => {
        if (Array.isArray(result)) {
          this.filteredUsers = result;
        } else {
          this.filteredUsers = result.users;
        }
        this.isSearching = false;
      },
      error: (error) => {
        console.error('Search error:', error);
        this.filteredUsers = this.users;
        this.isSearching = false;
      }
    });
  }

  clearSearch(): void {
    this.searchControl.setValue('');
  }

  trackByUserId(index: number, user: User): number {
    return user.id;
  }
}
