# Migration Guide: Angular 17 → Angular 21

**Project:** angular-byn  
**Current Version:** Angular 17.2.3  
**Target Version:** Angular 21+

---

## 📋 Overview

Hướng dẫn nâng cấp codebase từ Angular 17 lên Angular 21 và áp dụng AI Code Review System.

---

## 🎯 Migration Strategy

### Phase 1: Upgrade Angular (Tuần 1-2)
- Update Angular từ 17 → 18 → 19 → 20 → 21
- Fix breaking changes
- Update dependencies

### Phase 2: Convert to Modern Patterns (Tuần 3-4)
- Convert components to standalone
- Migrate to inject()
- Adopt signals
- Update control flow syntax

### Phase 3: Enable Review System (Tuần 5)
- Enable CRITICAL rules enforcement
- Train team
- Monitor and adjust

---

## 📦 Phase 1: Angular Upgrade

### Step 1.1: Backup Current Code
```bash
git checkout -b backup-angular-17
git push origin backup-angular-17
git checkout main
git checkout -b upgrade-angular-21
```

### Step 1.2: Update Angular CLI
```bash
npm uninstall -g @angular/cli
npm install -g @angular/cli@21
```

### Step 1.3: Update Project Dependencies

**Method A: Automatic (Recommended)**
```bash
ng update @angular/core@18 @angular/cli@18
ng update @angular/core@19 @angular/cli@19
ng update @angular/core@20 @angular/cli@20
ng update @angular/core@21 @angular/cli@21
```

**Method B: Manual**
```bash
npm install --save \
  @angular/animations@21 \
  @angular/common@21 \
  @angular/compiler@21 \
  @angular/core@21 \
  @angular/forms@21 \
  @angular/platform-browser@21 \
  @angular/platform-browser-dynamic@21 \
  @angular/platform-server@21 \
  @angular/router@21 \
  @angular/ssr@21

npm install --save-dev \
  @angular/cli@21 \
  @angular/compiler-cli@21 \
  @angular-devkit/build-angular@21
```

### Step 1.4: Update Other Dependencies
```bash
# Update RxJS
npm install rxjs@latest

# Update TypeScript
npm install --save-dev typescript@~5.4.0

# Update Zone.js
npm install zone.js@latest
```

### Step 1.5: Fix Breaking Changes
```bash
# Run build to see errors
npm run build

# Common issues:
# - Deprecated APIs
# - Changed imports
# - Type incompatibilities
```

**Check migration guides:**
- [Angular 18 Update](https://update.angular.io/?v=17.0-18.0)
- [Angular 19 Update](https://update.angular.io/?v=18.0-19.0)
- [Angular 20 Update](https://update.angular.io/?v=19.0-20.0)
- [Angular 21 Update](https://update.angular.io/?v=20.0-21.0)

---

## 🔄 Phase 2: Convert to Modern Patterns

### Step 2.1: Convert Components to Standalone

**Before (Angular 17):**
```typescript
// user.module.ts
@NgModule({
  declarations: [UserComponent],
  imports: [CommonModule, FormsModule],
  exports: [UserComponent]
})
export class UserModule {}

// user.component.ts
@Component({
  selector: 'app-user',
  templateUrl: './user.component.html'
})
export class UserComponent {}
```

**After (Angular 21):**
```typescript
// user.component.ts
@Component({
  selector: 'byn-user',  // ✅ Update selector prefix
  templateUrl: './user.component.html',
  standalone: true,  // ✅ Add standalone
  imports: [CommonModule, FormsModule],  // ✅ Import dependencies
  changeDetection: ChangeDetectionStrategy.OnPush  // ✅ Add OnPush
})
export class BynUserComponent {}
```

**Migration script:**
```bash
# Use Angular CLI schematic
ng generate @angular/core:standalone --path=src/app --mode=convert-all
```

### Step 2.2: Migrate to inject()

**Before:**
```typescript
export class UserService {
  constructor(private http: HttpClient) {}
}
```

**After:**
```typescript
export class UserService {
  private http = inject(HttpClient);
}
```

**Find all occurrences:**
```bash
# Find constructor injections
grep -r "constructor(" src/ --include="*.ts"

# Or use our script
npm run review:rules
```

### Step 2.3: Adopt Signals

**Before:**
```typescript
export class UserComponent {
  private userSubject = new BehaviorSubject<User | null>(null);
  user$ = this.userSubject.asObservable();
  
  updateUser(user: User) {
    this.userSubject.next(user);
  }
}
```

**After:**
```typescript
export class BynUserComponent {
  user = signal<User | null>(null);
  
  updateUser(user: User) {
    this.user.set(user);
  }
}
```

### Step 2.4: Migrate @Input/@Output

**Before:**
```typescript
@Input() userId!: number;
@Output() userChange = new EventEmitter<User>();
```

**After:**
```typescript
userId = input.required<number>();
userChange = output<User>();

// Usage in methods
onUserClick() {
  this.userChange.emit(this.user());
}
```

### Step 2.5: Update Control Flow Syntax

**Before:**
```html
<div *ngIf="user">
  {{ user.name }}
</div>

<div *ngFor="let item of items; trackBy: trackByFn">
  {{ item.name }}
</div>
```

**After:**
```html
@if (user()) {
  <div>{{ user().name }}</div>
}

@for (item of items(); track item.id) {
  <div>{{ item.name }}</div>
}
```

**Automated migration:**
```bash
# Angular CLI will have migration schematics
ng generate @angular/core:control-flow
```

### Step 2.6: Add RxJS Cleanup

**Before:**
```typescript
ngOnInit() {
  this.service.getData().subscribe(data => {
    this.data = data;
  });
}
```

**After (Option 1 - async pipe):**
```typescript
data$ = this.service.getData();

// Template: {{ data$ | async }}
```

**After (Option 2 - takeUntilDestroyed):**
```typescript
private destroyRef = inject(DestroyRef);

ngOnInit() {
  this.service.getData()
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe(data => this.data.set(data));
}
```

---

## 🔧 Phase 3: Enable Review System

### Step 3.1: Enable Hooks
```bash
# Hooks are already created, just restart Kiro
# Close and reopen workspace
```

### Step 3.2: Run Initial Assessment
```bash
# Check current codebase
npm run review:rules > initial-assessment.txt

# Review violations
cat initial-assessment.txt
```

### Step 3.3: Create Migration Tasks

Based on violations, create tasks:

1. **High Priority (CRITICAL)**
   - [ ] Convert all components to standalone
   - [ ] Replace constructor injection with inject()
   - [ ] Add OnPush to all components
   - [ ] Replace @Input/@Output with signals

2. **Medium Priority (WARNING)**
   - [ ] Add RxJS cleanup
   - [ ] Move HttpClient to services
   - [ ] Replace 'any' types
   - [ ] Update component selectors

3. **Low Priority (INFO)**
   - [ ] Update control flow syntax
   - [ ] Add JSDoc comments
   - [ ] Refactor long functions

### Step 3.4: Migrate Component by Component

**Strategy:**
```bash
# 1. Pick one feature module
# 2. Convert all components in that module
# 3. Test thoroughly
# 4. Commit
# 5. Move to next module
```

**Example workflow:**
```bash
# Convert user module
git checkout -b migrate-user-module

# Convert components
# - user-list.component.ts
# - user-detail.component.ts
# - user-form.component.ts

# Check violations
npm run review:rules

# Test
npm run test

# Build
npm run build

# If all pass
git commit -m "refactor(user): migrate to Angular 21 patterns"
git push origin migrate-user-module
```

---

## 📊 Migration Checklist

### Before Starting
- [ ] Backup codebase (git branch)
- [ ] Document current dependencies
- [ ] Run full test suite (baseline)
- [ ] Note current bundle size

### Angular Upgrade
- [ ] Update CLI to v21
- [ ] Update core packages
- [ ] Update dependencies
- [ ] Fix breaking changes
- [ ] All tests pass
- [ ] Build succeeds

### Pattern Migration
- [ ] All components standalone
- [ ] All using inject()
- [ ] All using signals for state
- [ ] All components have OnPush
- [ ] All inputs/outputs are signals
- [ ] RxJS cleanup implemented
- [ ] Control flow updated

### Review System
- [ ] Hooks loaded in Kiro
- [ ] Scripts executable
- [ ] GitLab CI configured
- [ ] Team trained
- [ ] Documentation reviewed

### Validation
- [ ] No CRITICAL violations
- [ ] Build time acceptable
- [ ] Bundle size acceptable
- [ ] All tests pass
- [ ] Manual testing done
- [ ] Performance benchmarks OK

---

## 🚨 Common Issues & Solutions

### Issue 1: Build Fails After Upgrade
```bash
# Clear caches
rm -rf node_modules package-lock.json .angular
npm install
npm run build
```

### Issue 2: Type Errors
```bash
# Check TypeScript version compatibility
npm install --save-dev typescript@~5.4.0

# Update tsconfig.json if needed
```

### Issue 3: Tests Fail
```bash
# Update test setup for standalone
# TestBed.configureTestingModule({
#   imports: [ComponentToTest]  // Not declarations
# })
```

### Issue 4: SSR Breaks
```bash
# Check for browser API usage
npm run review:rules

# Add platform checks where needed
```

### Issue 5: Too Many Violations
```bash
# Prioritize CRITICAL only first
# Fix incrementally, module by module
# Don't try to fix everything at once
```

---

## 📈 Tracking Progress

### Create tracking spreadsheet:

| Module | Components | Status | Critical | Warning | Assignee |
|--------|-----------|--------|----------|---------|----------|
| Auth | 3 | ✅ Done | 0 | 0 | Dev A |
| User | 5 | 🔄 In Progress | 2 | 5 | Dev B |
| Admin | 7 | ⏳ Pending | 8 | 12 | - |

### Weekly metrics:
- Total violations: X → Y (↓Z%)
- Modules migrated: X/Y
- Test coverage: X%
- Build time: Xm Ys

---

## 🎯 Success Criteria

**Migration considered successful when:**

- ✅ Angular 21 fully upgraded
- ✅ Build succeeds with no errors
- ✅ All tests pass
- ✅ 0 CRITICAL violations
- ✅ < 10 WARNING violations per 1000 LOC
- ✅ Test coverage ≥ 70%
- ✅ Bundle size not increased > 10%
- ✅ No performance degradation
- ✅ Team comfortable with new patterns

---

## 📚 Resources

### Official Docs
- [Angular Update Guide](https://update.angular.io/)
- [Signals Guide](https://angular.dev/guide/signals)
- [Standalone Components](https://angular.dev/guide/components/importing)
- [Control Flow](https://angular.dev/guide/templates/control-flow)

### Team Resources
- `.kiro/README.md` - Review system guide
- `.kiro/samples/correct-example.component.ts` - Reference implementation
- `QUICK_START_REVIEW.md` - Quick start guide

---

**Timeline:** 5 weeks  
**Effort:** ~2-3 developers  
**Risk Level:** Medium (manageable with incremental approach)

**Questions?** See `.kiro/README.md` or ask the team lead.

---

_Last updated: 2026-06-20_
