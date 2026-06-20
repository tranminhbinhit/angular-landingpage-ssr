/**
 * SAMPLE FILE: Correct Angular 21 Component
 * 
 * This file demonstrates CORRECT patterns following all Angular 21 rules.
 * Use this as reference for proper implementation.
 */

import { Component, ChangeDetectionStrategy, DestroyRef, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { signal, input, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

// Service layer
import { UserService } from './user.service';

// Interface with I prefix
export interface IUser {
  id: number;
  name: string;
  email: string;
}

// ✅ Correct component
@Component({
  selector: 'byn-correct-example',  // ✅ Correct: byn- prefix
  templateUrl: './correct-example.component.html',
  styleUrls: ['./correct-example.component.scss'],
  standalone: true,  // ✅ Correct: Standalone
  imports: [CommonModule],  // ✅ Import dependencies
  changeDetection: ChangeDetectionStrategy.OnPush  // ✅ Correct: OnPush
})
export class BynCorrectExampleComponent {
  
  // ✅ Correct: Signal inputs
  userId = input.required<number>();
  userName = input<string>('Guest');
  
  // ✅ Correct: Signal outputs
  userChanged = output<number>();
  userDeleted = output<void>();
  
  // ✅ Correct: Signals for local state
  counter = signal(0);
  isLoading = signal(false);
  users = signal<IUser[]>([]);
  
  // ✅ Correct: inject() function instead of constructor
  private userService = inject(UserService);
  private destroyRef = inject(DestroyRef);
  private platformId = inject(PLATFORM_ID);
  
  // ✅ Correct: Empty constructor (or no constructor)
  constructor() {
    this.loadUsers();
  }
  
  // ✅ Correct: Proper RxJS cleanup with takeUntilDestroyed
  loadUsers(): void {
    this.isLoading.set(true);
    
    this.userService.getUsers()
      .pipe(takeUntilDestroyed(this.destroyRef))  // ✅ Cleanup
      .subscribe({
        next: (users) => {
          this.users.set(users);
          this.isLoading.set(false);
        },
        error: (error) => {
          console.error('Failed to load users:', error);
          this.isLoading.set(false);
        }
      });
  }
  
  // ✅ Correct: Signal update
  incrementCounter(): void {
    this.counter.update(value => value + 1);
  }
  
  // ✅ Correct: Emit signal output
  onUserChange(newUserId: number): void {
    this.userChanged.emit(newUserId);
  }
  
  // ✅ Correct: SSR-safe browser API usage
  getWindowWidth(): number {
    if (isPlatformBrowser(this.platformId)) {
      return window.innerWidth;
    }
    return 0;  // Default for SSR
  }
  
  // ✅ Correct: SSR-safe localStorage
  saveToStorage(key: string, value: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(key, value);
    }
  }
  
  // ✅ Correct: Proper typing (no 'any')
  processUserData(data: IUser): string {
    return `${data.name} (${data.email})`;
  }
  
  // ✅ Correct: Generic typing for unknown data
  parseUnknownData(data: unknown): IUser | null {
    if (
      typeof data === 'object' && 
      data !== null && 
      'id' in data && 
      'name' in data
    ) {
      return data as IUser;
    }
    return null;
  }
}
