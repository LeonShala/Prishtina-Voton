# Prishtina Voton

Platformë web ku banorët e Komunës së Prishtinës votojnë në votime konsultative të komunës. Votat ruhen dhe numërohen nga një smart contract në blockchain, kështu që askush, as komuna, nuk mund t'i ndryshojë.

## Çfarë bën projekti

- Banorët regjistrohen me të dhënat e tyre dhe lagjen ku jetojnë (62 lagje dhe fshatra të Prishtinës)
- Zyrtari i komunës i aprovon banorët dhe krijon votime me pyetje po/jo ose me disa opsione
- Banorët e aprovuar votojnë me portofolin MetaMask, një herë për secilin votim
- Rezultatet, votat e fundit dhe pjesëmarrja sipas lagjeve shfaqen live, direkt nga blockchain-i
- Çdo banor mund ta verifikojë që vota e tij është numëruar, me kodin e transaksionit

## Si funksionon

Projekti ka dy role:

| Roli | Çfarë bën | Çfarë nuk bën |
| --- | --- | --- |
| **Zyrtari i komunës** | Aprovon ose refuzon banorët, krijon votimet | Nuk voton, nuk regjistrohet si banor, nuk mund t'i ndryshojë votat |
| **Qytetari** | Regjistrohet, voton, verifikon votën | Nuk voton dy herë, nuk voton pa u aprovuar |

Rrjedha e një vote:

1. Qytetari regjistrohet në faqe dhe kërkesa ruhet në databazë
2. Zyrtari e aprovon dhe adresa e qytetarit shënohet në smart contract
3. Zyrtari krijon një votim
4. Qytetari voton dhe e konfirmon në MetaMask
5. Smart contract-i kontrollon rregullat dhe e regjistron votën
6. Rezultatet përditësohen për të gjithë

Smart contract-i e pranon votën vetëm nëse:

- qytetari është i verifikuar nga komuna
- votimi është i hapur (brenda afatit)
- qytetari nuk ka votuar më parë në atë votim

### Ku ruhet çfarë

| Blockchain (smart contract) | Databaza (MongoDB) |
| --- | --- |
| Adresa e portofolit dhe lagjja e banorit | Emri, mbiemri, numri personal, email-i |
| Struktura e votimit dhe afati | Titulli, përshkrimi dhe teksti i pyetjeve |
| Votat dhe numërimi i tyre | Statusi i kërkesës për regjistrim |

Të dhënat personale nuk shkojnë kurrë në blockchain. Votat nuk ruhen kurrë në databazë. Struktura e databazës është e përshkruar te [backend/DATABASE.md](backend/DATABASE.md).

## Teknologjitë

| Pjesa | Teknologjia |
| --- | --- |
| Smart contract | Solidity, Hardhat |
| Backend | Node.js, Express, Mongoose, MongoDB Atlas |
| Frontend | React, Vite, Tailwind CSS |
| Lidhja me blockchain | ethers.js, ABI, MetaMask |

## Struktura

```
Prishtina-Voton/
├── contracts/   Smart contract-i (PrishtinaVoton.sol), testet dhe publikimi
├── backend/     Serveri dhe databaza: banorët, votimet, lagjet
└── frontend/    Faqja web
```

## Si ta ndezësh

**Herën e parë:** te secila nga dosjet `contracts`, `backend` dhe `frontend` ekzekuto `npm install`. Te `backend`, kopjo `.env.example` si `.env`, vendos lidhjen me MongoDB dhe ekzekuto `npm run seed` (fut lagjet në databazë).

**Çdo herë:** kliko dy herë `nis-projektin.bat`. Hapen tre dritare (blockchain-i, serveri dhe faqja) dhe pas rreth një minute hapet faqja te `http://localhost:5173`.

Pa skedarin, me tre terminale:

```bash
# 1. Blockchain-i
cd contracts
npm run node

# 2. Smart contract-i dhe serveri
cd contracts
npm run deploy:local
cd ../backend
npm run sync
npm run dev

# 3. Faqja
cd frontend
npm run dev
```

**MetaMask:** shto rrjetin `Hardhat (lokal)` (RPC `http://127.0.0.1:8545`, Chain ID `31337`). Faqja e shton vetë kur klikon "Lidh portofolin". Pastaj importo llogaritë e testimit që shfaq dritarja e blockchain-it: llogaria `#0` është zyrtari i komunës, të tjerat përdoren si qytetarë.

## Si ta përdorësh

### Si qytetar

1. Kliko **Lidh portofolin** dhe zgjidh llogarinë tënde në MetaMask
2. Hap **Regjistrohu**, plotëso emrin, numrin personal, email-in dhe lagjen, pastaj **Dërgo kërkesën**
3. Prit që zyrtari ta aprovojë kërkesën. Te **Regjistrohu** do të shfaqet "Jeni banor i verifikuar".
4. Hap **Votimet**, zgjidh një votim të hapur, shëno përgjigjet dhe kliko **Hidhe votën**
5. Konfirmo në MetaMask. Pas konfirmimit shfaqet vula "VOTUAR" dhe kodi i transaksionit.
6. Te **Verifiko votën** fut kodin e transaksionit për të parë që vota është numëruar

### Si zyrtar i komunës

1. Lidh portofolin me llogarinë e zyrtarit. Lart shfaqet etiketa **Zyrtar**.
2. Hap **Paneli i Komunës** dhe kliko **Hyr si zyrtar** (nënshkrim falas në MetaMask)
3. Te **Kërkesat e banorëve**, kliko **Aprovo** ose **Refuzo** për secilin banor
4. Te **Krijo votim**, shkruaj titullin, pyetjet dhe afatin, pastaj **Krijo votimin**

## Testet

```bash
cd contracts
npm test
```

Testet kontrollojnë që smart contract-i refuzon banorin e paverifikuar, votën e dytë, votën jashtë afatit, përgjigjet e pavlefshme dhe zyrtarin si banor.

## Siguria

- Lidhja me databazën dhe çelësat ruhen te skedarët `.env`, që nuk ngarkohen në GitHub
- Vetëm zyrtari mund të aprovojë banorë dhe të krijojë votime, si në smart contract, ashtu edhe në server
- Askush nuk mund t'i ndryshojë apo fshijë votat pasi janë regjistruar
