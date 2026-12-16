# Školní systém – startovací projekt

Responzivní webová aplikace v Reactu + Vite se Supabase pro autentizaci a databázi. Projekt je připravený pro GitHub.

## Co je hotové

- Přihlašovací obrazovka napojená na Supabase Auth.
- Responzivní administrační vzhled a navigace.
- Přehledový dashboard s jasně označenými demonstračními údaji.
- Základní SQL schéma pro profily, třídy, předměty, známky, docházku, rozvrh, úkoly a zprávy.
- Základní Row Level Security (RLS) politiky.
- GitHub Actions kontrola sestavení.

## Co zatím není hotové

Jednotlivé stránky modulů jsou zatím připravené kostry, ne kompletní funkční moduly. Chybí například plnohodnotná správa rolí, vazby rodič–žák, odevzdávání úkolů, omluvenky, import/export, auditní log, přílohy, notifikace a kompletní testy. Před reálným školním provozem je nutný bezpečnostní audit a doplnění pravidel ochrany osobních údajů.

## 1. Spuštění lokálně

Potřebuješ Node.js 20 nebo novější.

```bash
npm install
cp .env.example .env
npm run dev
```

Otevři adresu, kterou vypíše Vite (obvykle `http://localhost:5173`).

## 2. Nastavení Supabase

1. Vytvoř projekt na [supabase.com](https://supabase.com).
2. V Supabase otevři **Project Settings → API**.
3. Zkopíruj Project URL a anon/public key do `.env`.
4. V SQL Editoru spusť celý soubor `supabase/schema.sql`.
5. V **Authentication → Users** vytvoř testovací účet.
6. V SQL Editoru vytvoř profil pro tento účet (nahraď UUID a jméno):

```sql
insert into public.profiles (id, full_name, role)
values ('UUID_UZIVATELE', 'Testovací uživatel', 'student');
```

Role `admin` přiděluj pouze důvěryhodným správcům. Nikdy nedávej `service_role` klíč do `.env` s prefixem `VITE_`, do GitHubu ani do frontendového kódu.

## 3. Nahrání na GitHub

Vytvoř prázdný repozitář a v této složce spusť:

```bash
git init
git add .
git commit -m "První verze školního systému"
git branch -M main
git remote add origin https://github.com/TVUJ-UCET/NAZEV-REPOZITARE.git
git push -u origin main
```

Soubor `.env` do GitHubu nikdy nenahrávej. Do repozitáře patří pouze `.env.example`.

## 4. Nasazení

Doporučené je nasazení na Vercel nebo Netlify. V nastavení projektu přidej proměnné `VITE_SUPABASE_URL` a `VITE_SUPABASE_ANON_KEY`, poté spusť build příkaz `npm run build` a výstupní složka je `dist`.

GitHub Pages může hostovat statický frontend, ale databáze a přihlášení běží v Supabase. Pro GitHub Pages je navíc potřeba správně nastavit Vite `base` podle názvu repozitáře a vyřešit směrování.

## Bezpečnost a osobní údaje

Toto je vývojová startovací šablona, nikoliv hotový certifikovaný školní systém. Nepoužívej skutečná data dětí ani citlivé školní záznamy, dokud nejsou doplněny a otestovány všechny RLS politiky, role, zálohování, audit, pravidla uchovávání a soulad s GDPR. Pro pilot používej pouze fiktivní data.

## Technologie

- React 18
- Vite 6
- Supabase Auth + PostgreSQL + Row Level Security
- React Router
- Lucide React
