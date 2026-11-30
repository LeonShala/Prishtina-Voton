# Prishtina Voton

Votim konsultativ komunal në blockchain për banorët e Prishtinës.

Banori regjistrohet → zyrtari i komunës e verifikon në blockchain → banori voton në 3 pyetje (2 po/jo + 1 me opsione) → rezultatet dhe pjesëmarrja sipas lagjeve lexohen live nga kontrata.

## Teknologjitë

| Pjesa | Teknologjia |
| --- | --- |
| Smart contract | Solidity 0.8, Hardhat |
| Blockchain | Hardhat (blockchain lokal për demon). Kontrata është gati për Polygon Amoy dhe mainnet, por nuk është publikuar atje. |
| Backend | Node.js, Express 5, Mongoose, MongoDB Atlas |
| Frontend | React 19, Vite, Tailwind CSS 4, React Router |
| Lidhja me blockchain | ethers.js v6 + ABI, MetaMask |

## Struktura

```
Prishtina-Voton/
├── contracts/   Smart contract-i, testet, skripti i deploy-it (Hardhat)
├── backend/     API (Express) + MongoDB: banorët, votimet, lagjet
└── frontend/    Faqja web (React + Vite + Tailwind)
```

## Ku ruhet çfarë

| Blockchain (kontrata) | MongoDB |
| --- | --- |
| Adresat e verifikuara dhe kodi i lagjes | Emri, numri personal, email-i |
| Struktura e votimit dhe afati | Titulli, përshkrimi, teksti i pyetjeve |
| Votat dhe numërimi | Statusi i kërkesës për regjistrim |
| Pjesëmarrja sipas lagjes | 62 lagjet dhe fshatrat e Prishtinës |

## Si ta ndezësh lokalisht (Windows)

Duhen **tre terminale** në VS Code (butoni **+** te paneli i terminalit).

### 1. Blockchain-i lokal dhe kontrata

Terminali 1:
```bash
cd contracts
npm install
npm test            # duhet: 11 passing
npm run node        # blockchain-i lokal; LËRE TË HAPUR
```

Terminali 2:
```bash
cd contracts
npm run deploy:local
```
Kjo e publikon kontratën dhe e kopjon ABI-në + adresën te `frontend/src/abi/` dhe `backend/abi/`.

### 2. Backend-i

1. Kopjo `backend/.env.example` si `backend/.env` dhe vendos `MONGODB_URI` nga MongoDB Atlas.
2. Terminali 2:
```bash
cd ../backend
npm install
npm run seed        # fut 62 lagjet në databazë (vetëm herën e parë)
npm run sync        # rikthen banorët e aprovuar dhe votimet në kontratë
npm run dev         # serveri: http://localhost:5000
```

### 3. Frontend-i

Terminali 3:
```bash
cd frontend
npm install
npm run dev         # faqja: http://localhost:5173
```

### 4. MetaMask me blockchain-in lokal

1. Në MetaMask: **Add network → Add a network manually**
   - Network name: `Hardhat Local`
   - RPC URL: `http://127.0.0.1:8545`
   - Chain ID: `31337`
   - Currency symbol: `ETH`
2. **Import account** me çelësat privatë që shfaq `npm run node`:
   - **Account #0** = zyrtari i komunës (ai që publikoi kontratën)
   - **Account #1, #2…** = banorët për demo

> Këto janë llogari testimi publike të Hardhat-it. **Mos dërgo kurrë para të vërteta në to.**

> Kur e ndal dhe e rindez `npm run node`, blockchain-i lokal fillon nga zero. `npm run sync` i rikthen automatikisht në kontratën e re banorët e aprovuar dhe votimet nga MongoDB, kështu që asgjë s'fshihet. Votat e vjetra janë vetëm në blockchain, prandaj pas rinisjes së tij nisin nga zero. Në MetaMask: **Settings → Advanced → Clear activity tab data**.

## Rrjedha e demos

1. Me **Account #1**: *Regjistrohu* → plotëso formën
2. Me **Account #0**: *Paneli i Komunës* → *Hyr si zyrtar* → *Aprovo* banorin
3. Me **Account #0**: *Krijo votim* (pyetjet janë të parambushura)
4. Me **Account #1**: *Votimet* → hap votimin → *Voto*
5. Provo të votosh sërish: kontrata e refuzon ("Keni votuar tashmë")
6. *Verifiko votën* me kodin e transaksionit

## Publikimi në Polygon (opsional, ende i pabërë)

1. Kopjo `contracts/.env.example` si `contracts/.env` dhe plotëso URL-të nga Alchemy dhe `PRIVATE_KEY` të llogarisë së zyrtarit.
2. Merr POL testimi nga [faucet.polygon.technology](https://faucet.polygon.technology) (për Amoy).
3. ```bash
   cd contracts
   npm run deploy:amoy        # ose: npm run deploy:polygon
   ```
4. Në `backend/.env` vendos `OFFICIAL_ADDRESS` = adresa e llogarisë që e publikoi.
5. Në `frontend/.env` vendos `VITE_RPC_URL` = URL-ja e Alchemy-t për të njëjtin rrjet.

## Siguria

- Skedarët `.env` nuk ngarkohen në GitHub (janë në `.gitignore`).
- Çelësi privat i zyrtarit nuk ndahet me askënd.
- Kontrata refuzon: banorin e paverifikuar, votën e dytë, votën jashtë afatit dhe përgjigjet e pavlefshme.
