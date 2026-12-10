---
name: Portfolio
tagline: Il sito che stai guardando
description: Sito personale in React e TypeScript, una pagina sola, con i progetti caricati a runtime da un'API mia e i contenuti che arrivano dai repository invece che da un database.
highlight: React 19 · API propria · deploy automatico
stack:
  - React
  - TypeScript
  - Vite
languages: [TypeScript, CSS]
types: [frontend]
priority: 4
status: active
---

## Contesto

Il portfolio che stai guardando nasce da un problema pratico: chi valuta un candidato ha pochi minuti, e nel mio caso doveva capire tre cose, chi sono, cosa ho costruito davvero e come contattarmi, senza leggere un CV in PDF.

Volevo anche evitare il copia e incolla: i progetti non sono scritti dentro il sito, ma arrivano da un'API che legge i repository GitHub. Aggiungere un progetto significa scrivere un file nel suo repo, non modificare il portfolio.

## Il mio ruolo

Progetto personale, interamente mio: design, codice, contenuti e deploy.

## Cosa fa

- **Una pagina, quattro sezioni**: Home, About, Progetti e Contatti, con la navigazione che segue lo scroll.
- **Progetti dal vivo**: la pagina chiama l'API del mio home server, riceve i progetti e li ordina per priorità; si possono filtrare per tipo e per tecnologia.
- **Dettaglio del progetto**: ogni scheda apre una finestra con la descrizione completa in markdown, le immagini in galleria e i link al repository.
- **Sfondo animato**: forme geometriche su canvas che si muovono con lo scroll, reagiscono al puntatore e si fermano se il sistema chiede meno animazioni.
- **Contatti**: email, GitHub e CV scaricabile, sempre raggiungibili.

## Architettura

React 19 con TypeScript e Vite, senza librerie di interfaccia e senza framework CSS: gli stili sono CSS scritto a mano, circa 1.100 righe, con due font variabili self-hosted.

I dati arrivano da `fetchProjects`, che chiama l'API del home server con `cache: 'no-cache'` e ordina i risultati per priorità. La finestra del progetto usa l'elemento nativo `<dialog>`, quindi il focus e la chiusura con Esc funzionano senza codice aggiuntivo.

Il markdown delle schede è interpretato da un parser scritto a mano, ottanta righe: riconosce grassetto, codice inline, liste, immagini singole e blocchi di immagini, che diventano una galleria. Non serve una libreria perché il formato è mio e deve accettare solo quello che decido io.

Lo sfondo è un canvas 2D ridimensionato in base alla densità dello schermo, con forme a parallelogramma distribuite per sezione; la velocità dipende dalla sezione visibile e il puntatore le respinge. Se `prefers-reduced-motion` è attivo, il ciclo di animazione non parte.

## Scelte tecniche

- **Contenuti nei repository, non nel sito**: un progetto nuovo è un file nuovo, e il portfolio lo vede alla sincronizzazione successiva. Nessun CMS da mantenere.
- **Parser markdown scritto a mano**: ottanta righe contro una dipendenza, e la certezza che il contenuto non possa iniettare HTML arbitrario.
- **`<dialog>` nativo invece di una modale costruita a mano**: gestione del focus, blocco dello scroll e tasto Esc arrivano dal browser.
- **Canvas invece di immagini o video di sfondo**: un solo elemento, nessun asset da scaricare, e il movimento si adatta alla sezione.
- **Deploy automatico su GitHub Pages**: ogni push su `main` compila e pubblica, quindi il sito non può restare indietro rispetto al codice.

## Stato e limiti

Il sito è online su GitHub Pages ed è la pagina che stai leggendo. Dipende dall'API del home server: se il server è spento, i progetti non si caricano e la pagina mostra un errore invece di una lista vuota.

I limiti: è solo in italiano, non c'è una versione inglese, e i contenuti possono arrivare solo dai repository che il server conosce. Non c'è un pannello di amministrazione, e non serve: per cambiare un testo si fa un commit.
