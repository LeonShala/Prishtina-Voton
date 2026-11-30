# Databaza e Prishtina Voton

Databaza është **MongoDB** (MongoDB Atlas, cluster `Cluster0`, Frankfurt), me emrin `prishtina-voton`.
Struktura përcaktohet me **Mongoose** te `models/`. Koleksionet krijohen automatikisht herën e parë që backend-i shkruan në to.

Një kopje e të dhënave gjendet te [`data/export/`](data/export/) (krijohet me `npm run export`).

## Ndarja mes MongoDB dhe blockchain-it

| MongoDB | Blockchain (smart contract) |
| --- | --- |
| Emri, mbiemri, numri personal, email-i | Adresa e portofolit dhe kodi i lagjes |
| Titulli, përshkrimi dhe teksti i pyetjeve | Struktura e votimit (sa opsione ka çdo pyetje) dhe afati |
| Statusi i kërkesës për regjistrim | Votat dhe numërimi i tyre |

Të dhënat personale nuk shkojnë kurrë në blockchain. Votat nuk ruhen kurrë në MongoDB.
Lidhja mes dy pjesëve: `Ballot.chainId` = ID-ja e votimit në kontratë; `Resident.walletAddress` = adresa që zyrtari e verifikon në kontratë.

## Koleksionet

### `residents` (models/Resident.js)

| Fusha | Lloji | Shënim |
| --- | --- | --- |
| `firstName`, `lastName` | String | |
| `personalNumber` | String, unik | 10 shifra |
| `email` | String | |
| `neighborhoodCode` | Number | kodi nga `neighborhoods` |
| `walletAddress` | String, unik | adresa e MetaMask |
| `status` | `pending` / `approved` / `rejected` | ndryshon nga zyrtari |
| `verifyTxHash` | String | transaksioni i `verifyResident()` në blockchain |
| `createdAt`, `updatedAt` | Date | automatikisht |

### `ballots` (models/Ballot.js)

| Fusha | Lloji | Shënim |
| --- | --- | --- |
| `chainId` | Number, unik | ID-ja e votimit në kontratë |
| `title`, `description`, `imageUrl` | String | |
| `questions` | Array | `{ text, type: "yesno" / "multiple", options: [String] }` |
| `start`, `end` | Date | të njëjtat si në kontratë |
| `createTxHash` | String | transaksioni i `createBallot()` |

### `neighborhoods` (models/Neighborhood.js)

| Fusha | Lloji | Shënim |
| --- | --- | --- |
| `code` | Number, unik | 1–29 lagje urbane, 30–62 fshatra |
| `name` | String | |
| `type` | `urbane` / `fshat` | |

Mbushet me `npm run seed` nga `data/lagjet.json` (sipas rregullores së Komunës së Prishtinës për bashkësitë lokale).

## Komandat

| Komanda | Çfarë bën |
| --- | --- |
| `npm run seed` | Fut 62 lagjet dhe fshatrat |
| `npm run sync` | Pas rinisjes së blockchain-it lokal, rikthen në kontratë banorët e aprovuar dhe votimet |
| `npm run export` | Ruan një kopje të databazës te `data/export/` |
