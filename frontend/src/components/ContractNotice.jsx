import { contractReady } from "../lib/contract";

export default function ContractNotice() {
  if (contractReady) return null;
  return (
    <div className="bg-amber-50 px-4 py-2 text-center text-sm text-amber-800">
      Kontrata nuk është publikuar ende. Ekzekutoni <code className="font-mono">npm run deploy:local</code> te dosja{" "}
      <code className="font-mono">contracts</code>.
    </div>
  );
}
