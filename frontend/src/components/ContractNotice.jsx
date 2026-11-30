import { contractReady } from "../lib/contract";

export default function ContractNotice() {
  if (contractReady) return null;
  return (
    <div className="border-b-2 border-accent-500 bg-paper px-4 py-2 text-center text-[15px]">
      Kontrata nuk është publikuar ende. Te dosja <code className="font-mono text-sm">contracts</code> ekzekuto{" "}
      <code className="font-mono text-sm">npm run deploy:local</code>.
    </div>
  );
}
