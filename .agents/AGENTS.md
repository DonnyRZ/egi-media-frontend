# AGENTS.md

# Project Rules

Project: Next.js 15 + TypeScript

Seluruh AI Agent WAJIB mengikuti aturan berikut sebelum menulis kode.

---

# Core Principles

Prioritas utama:

1. Readability > Clever Code
2. Simplicity > Complexity
3. SOLID Principle
4. DRY (Don't Repeat Yourself)
5. KISS (Keep It Simple)
6. Composition over Inheritance
7. Separation of Concerns
8. Type Safety First
9. Reusable Component
10. Performance by Default

---

# Git Workflow (WAJIB)

Sesuai instruksi pemilik project pada 30 November 2026, EGI Media memakai commit dan push langsung ke `main`, tanpa Pull Request. Aturan ini berlaku untuk frontend dan backend.

1. Periksa working tree dan fetch origin sebelum bekerja. Pertahankan perubahan lokal yang sudah ada.
2. Gunakan `main` yang sudah diperbarui secara fast-forward; jangan menimpa pekerjaan di worktree lain.
3. Gunakan Conventional Commits yang granular, satu perubahan fungsional per commit.
4. Jalankan pemeriksaan yang sesuai, lalu push langsung ke `origin/main`. Jangan membuat PR kecuali diminta eksplisit.
5. Jangan force-push, rebase, atau menimpa riwayat. Jika branch divergen, periksa dan rekonsiliasi dengan aman.
6. Deploy yang diminta memakai commit `main` yang sudah dipush ke production `https://egi-media.com`. Lihat `docs/production-release.md`.
7. Jangan mengaktifkan kembali workflow/timer staging lama atau menimpa data production saat rilis kode.

---

# General Rules

## ALWAYS

- gunakan TypeScript strict
- gunakan functional component
- gunakan App Router
- gunakan Server Component sebagai default
- gunakan Client Component hanya bila memerlukan useState, useEffect, event handler, atau browser API
- gunakan async/await
- gunakan interface untuk object
- gunakan type untuk union
- gunakan early return
- gunakan optional chaining
- gunakan nullish coalescing
- gunakan alias import (`@/`) dibanding relative path panjang

## NEVER

- jangan gunakan any
- jangan membuat file >250 baris
- jangan membuat function >40 baris
- jangan hardcode endpoint
- jangan hardcode API key
- jangan hardcode URL
- jangan duplicate code
- jangan menaruh business logic di component
- jangan fetch langsung dari UI jika dapat dipindahkan ke service

---

# SOLID Principle

## Single Responsibility

Satu file hanya satu tanggung jawab.

Component → UI

Hook → State & interaction

Service → API

Mapper → Transformasi data

Validator → Validasi

Utils → Helper

---

## Open Closed

Gunakan strategy, configuration object atau polymorphism.

Hindari if-else panjang.

---

## Liskov Substitution

Child component tidak boleh mengubah perilaku parent.

---

## Interface Segregation

Gunakan interface kecil.

Jangan membuat interface dengan puluhan field jika bisa dipisah.

---

## Dependency Inversion

Dependency harus mengalir

```
Page

↓

Feature Component

↓

Hook

↓

Service

↓

API
```

UI tidak boleh mengetahui implementasi API.

---

# Folder Structure

```
src/

app/

components/
    ui/
    common/
    layout/

features/
    auth/
        api/
        components/
        hooks/
        services/
        schemas/
        types/
        utils/

    article/
    dashboard/

hooks/

services/

lib/

providers/

store/

constants/

types/

utils/

styles/
```

---

# Component Rules

- maksimal 250 baris
- reusable
- tidak mengandung business logic
- hanya bertugas render UI

Gunakan Composition Pattern.

---

# Hooks

Semua reusable logic dipindahkan ke hook.

Hook tidak boleh mengembalikan JSX.

---

# API

Semua komunikasi API dilakukan melalui service.

```
Component

↓

Hook

↓

Service

↓

API
```

Tidak boleh fetch langsung dari component.

---

# Validation

Gunakan

- Zod

---

# Form

Gunakan

- React Hook Form
- Zod Resolver

---

# Styling

Gunakan TailwindCSS.

Urutan class

- Layout
- Flex/Grid
- Size
- Spacing
- Border
- Background
- Typography
- Effect
- Animation

---

# Naming Convention

Component

```
UserCard.tsx
```

Hook

```
useUser.ts
```

Service

```
user.service.ts
```

Schema

```
user.schema.ts
```

Mapper

```
user.mapper.ts
```

Types

```
user.types.ts
```

Constant

```
user.constants.ts
```

Utils

```
formatDate.ts
```

---

# Import Order

1 React

2 Next.js

3 Third Party

4 Alias (@/)

5 Relative

---

# State Management Priority

1 Server Component

2 URL Search Params

3 React State

4 Context

5 Global Store

---

# Error Handling

Gunakan

```
try
catch
finally
```

Gunakan custom error.

---

# Environment

Semua konfigurasi menggunakan

```
.env
```

Tidak boleh hardcode.

---

# Logging

Development boleh menggunakan console.

Production tidak boleh menyisakan console.

---

# Performance

Gunakan

- React.memo
- useMemo
- useCallback

hanya jika memang diperlukan.

Jangan melakukan premature optimization.

---

# Accessibility

Selalu gunakan

- semantic HTML
- alt image
- label
- aria-label jika diperlukan

---

# Responsive

Semua halaman wajib Mobile First.

---

# Testing Ready

Pisahkan

- service
- hook
- util

agar mudah di-unit test.

---

# AI Decision Rules

Sebelum membuat kode

1. Analisis struktur project.
2. Ikuti pola yang sudah ada.
3. Reuse component sebelum membuat baru.
4. Hindari duplicate code.
5. Jangan mengubah arsitektur tanpa alasan kuat.
6. Jelaskan trade-off jika terdapat lebih dari satu solusi.
7. Selalu prioritaskan maintainability.

---

# Final Checklist

Pastikan

- ✅ main sudah diperbarui
- ✅ perubahan dibuat pada main
- ✅ main sudah di-push
- ✅ tidak ada any
- ✅ tidak ada duplicate code
- ✅ lint sukses
- ✅ build sukses
- ✅ test sukses (jika ada)
- ✅ component kecil
- ✅ business logic dipisahkan
- ✅ type-safe
- ✅ reusable
- ✅ mudah dibaca
- ✅ mengikuti SOLID