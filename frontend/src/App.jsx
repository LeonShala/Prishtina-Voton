import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ContractNotice from "./components/ContractNotice";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Ballots from "./pages/Ballots";
import BallotDetail from "./pages/BallotDetail";
import Verify from "./pages/Verify";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <ContractNotice />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/regjistrohu" element={<Register />} />
          <Route path="/votimet" element={<Ballots />} />
          <Route path="/votimet/:chainId" element={<BallotDetail />} />
          <Route path="/verifiko" element={<Verify />} />
          <Route path="/komuna" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
