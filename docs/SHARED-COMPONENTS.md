# Swimming Academy Management System
## SHARED_COMPONENTS.md
**Version:** 1.0 — Team Review Draft  
**Stack:** Next.js + TypeScript + Tailwind CSS

> This document defines reusable UI components shared across Admin, Swimmer, and Coach portals. Feature-specific components may be built inside their feature folders, but should reuse these shared primitives.

---

## 1. Component principles

1. Shared components must be reusable and independent of academy business data.
2. Use TypeScript interfaces/types for every component's props.
3. Use controlled inputs when the parent owns the form state.
4. Components should not fetch data directly. Data fetching belongs in feature hooks/services or server components.
5. Use design tokens from the approved Ocean Blue + Aqua palette.
6. Support responsive layouts and Arabic RTL / English LTR.
7. Avoid duplicating a component. If a shared component needs a new capability, discuss it and extend its API consistently.
8. Prefer semantic HTML, keyboard accessibility, visible focus states, and clear validation messages.

## 2. Suggested folder structure

```text
src/
├── components/
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Select.tsx
│   │   ├── Textarea.tsx
│   │   ├── Badge.tsx
│   │   ├── StatusBadge.tsx
│   │   ├── Modal.tsx
│   │   ├── ConfirmDialog.tsx
│   │   ├── Loading.tsx
│   │   └── EmptyState.tsx
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   ├── Navbar.tsx
│   │   └── PageHeader.tsx
│   ├── data-display/
│   │   ├── StatCard.tsx
│   │   ├── DataTable.tsx
│   │   ├── SearchBar.tsx
│   │   └── Pagination.tsx
│   └── forms/
│       ├── FormField.tsx
│       └── FormActions.tsx
└── features/
    ├── swimmers/
    ├── coaches/
    ├── subscriptions/
    ├── schedule/
    ├── attendance/
    ├── complaints/
    └── payments/
```

Feature-specific forms (for example `SwimmerForm` or `ComplaintForm`) should live inside the relevant feature folder, not in the generic UI folder.

## 3. Shared component APIs

### 3.1 Button

```ts
export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}
```

### 3.2 Input

```ts
export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}
```

### 3.3 Select

```ts
export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface SelectProps {
  label?: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
}
```

### 3.4 Textarea

```ts
export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}
```

### 3.5 PageHeader

```ts
export interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  breadcrumbs?: Array<{ label: string; href?: string }>;
}
```

### 3.6 Sidebar

```ts
export interface SidebarItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
  children?: SidebarItem[];
}

export interface SidebarProps {
  items: SidebarItem[];
  currentPath: string;
  logo?: React.ReactNode;
  isOpen?: boolean;
  onClose?: () => void;
}
```

Navigation items should be provided by each portal's layout. Sidebar should not hardcode Admin/Coach/Swimmer routes.

### 3.7 Navbar

```ts
export interface NavbarUser {
  name: string;
  role: "admin" | "coach" | "swimmer";
  avatarUrl?: string;
}

export interface NavbarProps {
  user: NavbarUser;
  onMenuClick?: () => void;
  onLogout?: () => void;
}
```

### 3.8 StatCard

```ts
export interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    label?: string;
    direction: "up" | "down" | "neutral";
  };
}
```

### 3.9 StatusBadge

```ts
export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";

export interface StatusBadgeProps {
  label: string;
  tone: StatusTone;
}
```

Do not hardcode business calculations inside StatusBadge. The parent maps a domain status to a label and tone.

### 3.10 DataTable

```ts
export interface DataTableColumn<T> {
  key: keyof T | string;
  header: string;
  render?: (row: T) => React.ReactNode;
  align?: "start" | "center" | "end";
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  isLoading?: boolean;
  emptyMessage?: string;
}
```

For complex sorting/filtering/server pagination, keep the behavior in the feature layer and pass the current page's rows to the table.

### 3.11 SearchBar

```ts
export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel: string;
}
```

### 3.12 Pagination

```ts
export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}
```

### 3.13 Modal

```ts
export interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
}
```

Modal should support Escape key, focus management, and accessible labeling.

### 3.14 ConfirmDialog

```ts
export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "default" | "danger";
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}
```

### 3.15 EmptyState

```ts
export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}
```

### 3.16 Loading

```ts
export interface LoadingProps {
  label?: string;
  fullPage?: boolean;
}
```

### 3.17 FormField (optional wrapper)

```ts
export interface FormFieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  children: React.ReactNode;
}
```

---

## 4. Design tokens

Use the approved palette consistently. Prefer CSS variables so the theme can be adjusted centrally.

| Token | Value |
|---|---|
| `--color-primary` | `#073B5C` |
| `--color-secondary` | `#087E9B` |
| `--color-accent` | `#20B8B0` |
| `--color-water` | `#75D5E5` |
| `--color-surface` | `#E8F7FA` |
| `--color-background` | `#F7FAFC` |
| `--color-success` | `#16A36A` |
| `--color-warning` | `#E9A23B` |
| `--color-danger` | `#DC5555` |

Typography:
- English: Inter
- Arabic: Cairo

Support `dir="rtl"` for Arabic and `dir="ltr"` for English. Prefer logical CSS properties (`margin-inline-start`, `padding-inline-end`, etc.) over left/right-specific styling.

## 5. Shared TypeScript conventions

- Export reusable component types from the component file or a nearby `types.ts`.
- Use `type`/`interface` consistently; do not create duplicate types for the same concept.
- Use domain types from `src/types/` rather than redefining Swimmer, Coach, or Subscription inside components.
- Use `React.ReactNode` for slots such as icons/actions/children.
- Avoid `any`. Use generics for reusable components such as `DataTable<T>`.
- Keep UI component props separate from database row types when their needs differ.

## 6. Ownership and implementation

Suggested first implementation owners:

| Area | Owner |
|---|---|
| Shared UI primitives and design tokens | Omnia / Team Lead |
| Portal-specific navigation configuration | Each portal owner |
| DataTable and data display | Agree one owner before implementation |
| Feature forms | Respective feature owner |
| Shared types | Team review; one canonical source |

Before creating a new shared component, search `src/components/` and agree whether an existing component can be extended.

## 7. Definition of Done

A shared component is ready when:
- It has typed props and no avoidable `any`.
- It follows the approved palette and typography.
- It works on mobile and desktop.
- It supports RTL/LTR where relevant.
- It has loading/disabled/error states where relevant.
- It is keyboard accessible.
- It has at least one usage example or is integrated into a page.
- It is committed on the agreed feature branch and reviewed before merging.

**Status:** Draft for team review. Agree the APIs before parallel implementation.
