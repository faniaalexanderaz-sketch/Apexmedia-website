# Creare l'utente di Jenny e la sua passkey

Prima volta, una sola volta. Servono il database Neon collegato e le variabili del README impostate.

## 1. Il tuo primo accesso (admin)

1. Su Vercel, progetto `essenza-crm` → Settings → Environment Variables: controlla che ci siano
   `ADMIN_EMAIL` (la tua email) e `ADMIN_PASSWORD` (almeno 10 caratteri).
2. Apri l'indirizzo di produzione. Al primo avvio l'app crea il tuo utente admin.
3. Entra con email e password.
4. Vai in **Impostazioni → Il mio profilo → Password** e cambia la password.
5. Ora puoi togliere `ADMIN_EMAIL` e `ADMIN_PASSWORD` da Vercel (non servono più).

## 2. Crea l'utente di Jenny

1. **Impostazioni → Utenti → Nuovo utente**.
2. Nome: `Jenny`. Email: la sua. Ruolo: **Titolare**.
3. Password provvisoria: scrivila tu (almeno 10 caratteri, es. `Essenza-2027-giada`). Salva.
4. La lingua parte già su "中 + IT" (cinese con l'italiano sotto).

Per altre persone del centro usa il ruolo **Operatrice**: vedono agenda, schede e visite, ma non gli incassi.

## 3. La passkey di Jenny (Touch ID sul Mac, Face ID sull'iPhone)

Va fatta **sul suo dispositivo**, con lei davanti:

1. Sul Mac di Jenny apri l'indirizzo dell'app in **Safari**.
2. Entra con la sua email e la password provvisoria.
3. **设置 (Impostazioni) → 我的账户 (Il mio profilo) → 指纹或面容登录 → 在这台设备上添加**.
4. Il Mac chiede il Touch ID: lei appoggia il dito. Fatto.
5. Se Mac e iPhone hanno lo stesso ID Apple con il Portachiavi iCloud acceso, la passkey arriva da sola
   anche sull'iPhone. Altrimenti ripeti i passi 1–4 sull'iPhone (lì userà il Face ID).
6. Dalla prossima volta, nella pagina di accesso tocca **用 Touch ID / Face ID 登录** e basta.
7. Fai cambiare a Jenny la password provvisoria (stessa pagina, sezione 密码) e conservala: serve
   se un giorno la passkey non funziona.

Nella lista Utenti vedi, accanto all'impronta, quante passkey ha ogni persona.

## Se Jenny perde il telefono o il Mac

1. Entra tu come admin → **Impostazioni → Utenti → Jenny → modifica**.
2. Scrivi una nuova password e salva: le altre sessioni restano, quindi chiedi a Jenny di entrare
   da un dispositivo sicuro e usare **退出其他设备 (Scollega gli altri dispositivi)**.
3. Per bloccare subito un account: togli la spunta "Può accedere".

## Attenzione al dominio

Le passkey valgono solo sul dominio in `PASSKEY_RP_ID`. Se un giorno passi a un dominio tuo
(es. `crm.essenzadoriente.it`), aggiorna `PASSKEY_RP_ID` e `BETTER_AUTH_URL`: Jenny entrerà una volta con la
password e aggiungerà di nuovo la passkey.
