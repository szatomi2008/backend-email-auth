# Email auth by session

E-mail + jelszó alapú bejelentkezés adatbázisban tárolt sessionnel (React, Express, MySQL),
elfelejtett jelszó e-mailben küldött linkkel (Nodemailer).

## Futtatás

```bash
docker compose up -d
pnpm install
pnpm api
pnpm dev
```

A `pnpm api` és a `pnpm dev` külön terminálban fut.

Teszt felhasználó: `teszt@example.com` / `titok123`. Új felhasználó: `pnpm add-user <email> <jelszó>`.

## E-mail küldés

`.env` nélkül a levelek a helyi Mailpit szerverre mennek, megnézhetők itt: http://localhost:8025

Gmailhez másold a `.env.example` fájlt `.env` néven, és add meg a címedet és az
[App Password](https://myaccount.google.com/apppasswords) értékét. A `.env` nem kerül a repóba.
