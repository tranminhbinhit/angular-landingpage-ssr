# Angular 21 Coding Standards & Review Rules

## 🎯 Mục đích

File này định nghĩa các quy tắc Angular 21 cho project `angular-byn`. AI Agent sẽ sử dụng để review code tự động.

## 📋 Severity Levels

- **🔴 CRITICAL (BLOCK)**: Chặn commit/merge - phải sửa ngay
- **🟡 WARNING**: Cảnh báo - nên sửa nhưng không chặn
- **🔵 INFO**: Thông tin - gợi ý cải thiện

---

## 🏗️ ANGULAR 21 MODERN PATTERNS

### 1. Standalone Components (🔴 CRITICAL)

**Rule:** Tất cả components, directives, pipes PHẢI là standalone.

**❌ Sai:**
```typescript
@Component({
  selector: 'byn-user-card',
  standalone: false, // ❌
  templateUrl: './user-card.component.html'
})
export class UserCardComponent {}
```

**✅ Đúng:**
```typescript
@Component({
  selector: 'byn-user-card',
  standalone: true, // ✅
  imports: [CommonModule, FormsModule],
  templateUrl: './user-card.component.html'
})
export class UserCardComponent {}
```

**Detection:**
- Search for `standalone: false` or missing `standalone` property
- NgModule declarations (except root AppModule for legacy compatibility)

---

### 2. inject() Function (🔴 CRITICAL)

**Rule:** PHẢI dùng `inject()` thay vì constructor injection.

**❌ Sai:**
```typescript
export class UserService {
  constructor(private http: HttpClient) {} // ❌
}
```

**✅ Đúng:**
```typescript
export class UserService {
  private http = inject(HttpClient); // ✅
  
  getUsers() {
    return this.http.get('/api/users');
  }
}
```

**Detection:**
- Constructor với parameters: `constructor(private|public|protected ...)`
- Exception: Constructor rỗng là OK

---

### 3. Signals for Local State (🔴 CRITICAL)

**Rule:** Dùng `signal()` cho local state thay vì Subject/BehaviorSubject.

**❌ Sai:**
```typescript
export class CounterComponent {
  count = new BehaviorSubject<number>(0); // ❌
  
  increment() {
    this.count.next(this.count.value + 1);
  }
}
```

**✅ Đúng:**
```typescript
export class CounterComponent {
  count = signal(0); // ✅
  
  increment() {
    this.count.update(v => v + 1);
  }
}
```

**Detection:**
- `new BehaviorSubject<...>` or `new Subject<...>` for component local state
- Exception: Services có thể dùng Subject cho complex state management

---

### 4. OnPush Change Detection (🔴 CRITICAL)

**Rule:** Tất cả components PHẢI dùng OnPush.

**❌ Sai:**
```typescript
@Component({
  selector: 'byn-user-list',
  changeDetection: ChangeDetectionStrategy.Default, // ❌
  // or missing changeDetection
})
```

**✅ Đúng:**
```typescript
@Component({
  selector: 'byn-user-list',
  changeDetection: ChangeDetectionStrategy.OnPush, // ✅
})
```

**Detection:**
- Missing `changeDetection` property
- `ChangeDetectionStrategy.Default`

---

### 5. RxJS Subscription Cleanup (🟡 WARNING)

**Rule:** Subscriptions PHẢI được cleanup bằng `takeUntilDestroyed()` hoặc `async` pipe.

**❌ Sai:**
```typescript
export class UserComponent implements OnInit {
  ngOnInit() {
    this.userService.getUser().subscribe(user => { // ❌ No cleanup
      this.user = user;
    });
  }
}
```

**✅ Đúng (Option 1 - async pipe):**
```typescript
export class UserComponent {
  user$ = this.userService.getUser(); // ✅
}

// Template: {{ user$ | async }}
```

**✅ Đúng (Option 2 - takeUntilDestroyed):**
```typescript
export class UserComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  
  ngOnInit() {
    this.userService.getUser()
      .pipe(takeUntilDestroyed(this.destroyRef)) // ✅
      .subscribe(user => this.user = user);
  }
}
```

**Detection:**
- `.subscribe(` without `takeUntilDestroyed` or `takeUntil`
- Check if result assigned to template (should use async pipe)

---

### 6. Control Flow Syntax (🟡 WARNING)

**Rule:** Khuyến khích dùng `@if`, `@for`, `@switch` thay vì `*ngIf`, `*ngFor`.

**❌ Cũ (Still works nhưng deprecated):**
```html
<div *ngIf="user">{{ user.name }}</div>
<div *ngFor="let item of items">{{ item }}</div>
```

**✅ Mới:**
```html
@if (user) {
  <div>{{ user.name }}</div>
}

@for (item of items; track item.id) {
  <div>{{ item }}</div>
}
```

**Detection:**
- `*ngIf`, `*ngFor`, `*ngSwitch` in templates

---

### 7. No HttpClient in Components (🟡 WARNING)

**Rule:** Components KHÔNG nên inject HttpClient trực tiếp. Dùng Services.

**❌ Sai:**
```typescript
export class UserComponent {
  private http = inject(HttpClient); // ❌ in component
  
  loadUsers() {
    this.http.get('/api/users').subscribe(...);
  }
}
```

**✅ Đúng:**
```typescript
// user.service.ts
export class UserService {
  private http = inject(HttpClient); // ✅ in service
  
  getUsers() {
    return this.http.get('/api/users');
  }
}

// user.component.ts
export class UserComponent {
  private userService = inject(UserService); // ✅
  
  loadUsers() {
    this.userService.getUsers().subscribe(...);
  }
}
```

**Detection:**
- `inject(HttpClient)` in `*.component.ts` files

---

### 8. Signal Inputs/Outputs (🔴 CRITICAL)

**Rule:** Dùng `input()`, `output()` thay vì `@Input()`, `@Output()`.

**❌ Cũ:**
```typescript
export class UserCardComponent {
  @Input() user!: User; // ❌
  @Output() userClick = new EventEmitter<User>(); // ❌
}
```

**✅ Mới:**
```typescript
export class UserCardComponent {
  user = input.required<User>(); // ✅
  userClick = output<User>(); // ✅
  
  onUserClick() {
    this.userClick.emit(this.user());
  }
}
```

**Detection:**
- `@Input()` or `@Output()` decorators
- `new EventEmitter<...>()`

---

### 9. Strict TypeScript - No 'any' (🟡 WARNING)

**Rule:** Tránh dùng `any`. Dùng `unknown` hoặc define interface.

**❌ Sai:**
```typescript
function processData(data: any) { // ❌
  return data.value;
}
```

**✅ Đúng:**
```typescript
interface IUserData {
  value: string;
}

function processData(data: IUserData) { // ✅
  return data.value;
}

// Or use unknown if type truly unknown
function processData(data: unknown) {
  if (typeof data === 'object' && data !== null) {
    return (data as IUserData).value;
  }
}
```

**Detection:**
- `: any` in function parameters, return types, properties
- Exception: Third-party library types that force `any`

---

## 🎨 NAMING CONVENTIONS

### Components (🟡 WARNING)

**Rule:** Components phải có prefix `byn-` và file dùng kebab-case.

**✅ Đúng:**
```
byn-user-card.component.ts
byn-user-card.component.html
byn-user-card.component.scss

selector: 'byn-user-card'
class: BynUserCardComponent
```

**Detection:**
- Component selectors không bắt đầu bằng `byn-`
- Component files không theo pattern `byn-*.component.ts`

---

### Services (🟡 WARNING)

**Rule:** Services phải có suffix `Service`.

**✅ Đúng:**
```
user.service.ts
auth.service.ts

class UserService
class AuthService
```

**Detection:**
- Service files không kết thúc bằng `.service.ts`
- Service classes không kết thúc bằng `Service`

---

### Interfaces (🟡 WARNING)

**Rule:** Interfaces phải có prefix `I`.

**✅ Đúng:**
```typescript
export interface IUser {
  id: number;
  name: string;
}

export interface IApiResponse<T> {
  data: T;
  message: string;
}
```

**Detection:**
- `interface` không bắt đầu bằng `I`

---

### Files (🔵 INFO)

**Rule:** Tất cả files dùng kebab-case.

**✅ Đúng:**
```
user-profile.component.ts
auth-guard.service.ts
user-data.interface.ts
```

**❌ Sai:**
```
UserProfile.component.ts
AuthGuard.service.ts
```

---

## 🏗️ ARCHITECTURE RULES

### Folder Structure (🔵 INFO)

```
src/
├── app/
│   ├── core/           # Singleton services, guards, interceptors
│   │   ├── services/
│   │   ├── guards/
│   │   └── interceptors/
│   ├── shared/         # Shared components, pipes, directives
│   │   ├── components/
│   │   ├── pipes/
│   │   └── directives/
│   ├── features/       # Feature modules
│   │   ├── user/
│   │   │   ├── components/
│   │   │   ├── services/
│   │   │   └── user.routes.ts
│   │   └── auth/
│   └── app.component.ts
└── assets/
```

---

## 🔒 SSR (Server-Side Rendering) RULES

### Platform Check (🟡 WARNING)

**Rule:** Khi dùng browser APIs, phải check `isPlatformBrowser()`.

**❌ Sai:**
```typescript
ngOnInit() {
  const width = window.innerWidth; // ❌ Breaks in SSR
  localStorage.setItem('key', 'value'); // ❌
}
```

**✅ Đúng:**
```typescript
export class MyComponent {
  private platformId = inject(PLATFORM_ID);
  
  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      const width = window.innerWidth; // ✅
      localStorage.setItem('key', 'value'); // ✅
    }
  }
}
```

**Detection:**
- Direct usage of `window`, `document`, `localStorage`, `sessionStorage`
- Without `isPlatformBrowser()` check

---

## 🧪 TESTING REQUIREMENTS

### Coverage (🔴 CRITICAL)

**Rule:** Unit test coverage phải ≥ 70%.

**Detection:**
- Run `npm run test -- --code-coverage`
- Check coverage report: `coverage/index.html`

---

### Test Structure (🔵 INFO)

```typescript
describe('UserService', () => {
  let service: UserService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UserService]
    });
    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should fetch users', () => {
    const mockUsers = [{ id: 1, name: 'Test' }];
    
    service.getUsers().subscribe(users => {
      expect(users).toEqual(mockUsers);
    });

    const req = httpMock.expectOne('/api/users');
    expect(req.request.method).toBe('GET');
    req.flush(mockUsers);
  });

  afterEach(() => {
    httpMock.verify();
  });
});
```

---

## 🔐 SECURITY RULES

### XSS Prevention (🔴 CRITICAL)

**Rule:** KHÔNG bao giờ dùng `innerHTML` với user input. Dùng sanitization.

**❌ Sai:**
```typescript
@Component({
  template: `<div [innerHTML]="userInput"></div>` // ❌ XSS risk
})
export class MyComponent {
  userInput = '<script>alert("XSS")</script>';
}
```

**✅ Đúng:**
```typescript
export class MyComponent {
  private sanitizer = inject(DomSanitizer);
  
  get safeHtml() {
    return this.sanitizer.sanitize(SecurityContext.HTML, this.userInput); // ✅
  }
}
```

---

## 📦 LIBRARY PROJECT RULES

### Public API (🟡 WARNING)

**Rule:** Library `byn-landing-page` chỉ export public API qua `public-api.ts`.

**✅ Đúng:**
```typescript
// projects/byn-landing-page/src/public-api.ts
export * from './lib/byn-landing-page.module';
export * from './lib/components/byn-banner/byn-banner.component';
export { IBannerConfig } from './lib/interfaces/banner.interface';
```

**Detection:**
- Direct import từ library internals: `import { X } from 'byn-landing-page/lib/internal/...'`

---

## 🎯 REVIEW CHECKLIST

AI Agent sẽ check theo thứ tự:

### Phase 1: Build & Compile (🔴 CRITICAL)
- [ ] `npm run build` succeeds
- [ ] No TypeScript compilation errors
- [ ] No missing dependencies

### Phase 2: Critical Rules (🔴 BLOCK)
- [ ] All components are standalone
- [ ] Using `inject()` instead of constructor
- [ ] Using `signal()` for local state
- [ ] All components have OnPush
- [ ] Signal inputs/outputs instead of decorators
- [ ] No XSS vulnerabilities

### Phase 3: Major Rules (🟡 WARNING)
- [ ] RxJS subscriptions cleaned up
- [ ] No HttpClient in components
- [ ] No 'any' types
- [ ] Using control flow syntax
- [ ] Naming conventions (byn-*, *Service, I*)
- [ ] SSR platform checks

### Phase 4: Tests (🔴 CRITICAL)
- [ ] Unit tests pass
- [ ] Coverage ≥ 70%

### Phase 5: Code Quality (🔵 INFO)
- [ ] No code duplication
- [ ] Functions < 50 lines
- [ ] Proper JSDoc comments
- [ ] Consistent formatting

---

## 📝 REVIEW REPORT FORMAT

```markdown
## 🔍 Code Review Report

**Branch:** feature/user-management
**Files Changed:** 5 files
**Date:** 2026-06-20

### ❌ Critical Issues (BLOCK) - 2 found
1. **File:** `src/app/user/user.component.ts:15`
   - **Rule:** inject() function required
   - **Found:** `constructor(private http: HttpClient)`
   - **Fix:** Replace with `private http = inject(HttpClient);`

2. **File:** `src/app/user/user.component.ts:8`
   - **Rule:** Standalone components required
   - **Found:** `standalone: false`
   - **Fix:** Change to `standalone: true`

### ⚠️ Warnings - 3 found
1. **File:** `src/app/user/user.component.ts:25`
   - **Rule:** RxJS cleanup required
   - **Found:** `.subscribe(` without cleanup
   - **Suggestion:** Use `async` pipe or `takeUntilDestroyed()`

### 💡 Info - 1 found
1. **File:** `src/app/user/user.service.ts:10`
   - **Rule:** JSDoc recommended
   - **Suggestion:** Add method documentation

---

**Summary:**
- ⛔ **DO NOT MERGE** - 2 Critical issues must be fixed
- Test Coverage: 75% ✅
- Build Status: ❌ Failed

**Next Steps:**
1. Fix 2 critical issues
2. Re-run build
3. Request review again
```

---

## 🚀 USAGE

### For AI Agent:
```
When reviewing code:
1. Check all CRITICAL rules first (BLOCK if violated)
2. Report WARNINGS (don't block but notify)
3. Provide INFO suggestions
4. Generate structured report
5. Suggest specific fixes with code examples
```

### For Developers:
```bash
# Trigger manual review
npm run lint
npm run build
npm run test

# Check specific file
kiro review src/app/user/user.component.ts
```

---

**Last Updated:** 2026-06-20
**Version:** 1.0.0
**Applicable to:** Angular 21+
