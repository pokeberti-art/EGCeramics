# Sito EG Ceramics: come metterlo online su Cloudflare Pages

I nomi dei menu possono cambiare leggermente.

1. Crea un repository su GitHub (va bene privato) e carica **tutto** il contenuto di questa cartella: `public`, `functions` e questo file.
2. Crea un account gratuito su cloudflare.com. Vai in **Workers & Pages**, crea un progetto **Pages** (non Worker) e collegalo al repository.
3. Impostazioni di build: nessun framework, comando di build vuoto, cartella di output `public`. Avvia il deploy.
4. In **Storage & Databases, KV** crea un archivio, per esempio `eg-ceramics`.
5. Nel progetto Pages, **Settings, Bindings**: aggiungi un KV namespace, nome variabile `SITO`, e scegli l'archivio appena creato.
6. In **Settings, Variables and Secrets** aggiungi il segreto `PASSWORD_SITO`, almeno 10 caratteri.
7. Rifai il deploy: i passi 5 e 6 valgono solo dal deploy successivo.
8. Apri il sito, in fondo tocca **Area riservata** (oppure aggiungi `#gestione` all'indirizzo) ed entra con la password.

Le modifiche dal pannello arrivano a tutti entro circa un minuto.
Collega il dominio definitivo **prima** di stampare il QR code.
Non caricare la cartella trascinandola: senza GitHub il salvataggio delle impostazioni non funziona.

Per aggiungere un prodotto nuovo: una riga in `public/prodotti.js`, poi la foto dal pannello. Non scrivere prezzi in quel file: chiunque può leggerlo.
