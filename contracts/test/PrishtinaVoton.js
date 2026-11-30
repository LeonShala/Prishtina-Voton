const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time, loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

// Kodet e lagjeve (te njejtat qe ruhen ne MongoDB)
const DARDANIA = 1;
const ULPIANA = 2;
const SEVEN_DAYS = 7 * 24 * 60 * 60;

describe("PrishtinaVoton", function () {
  // Gjendja fillestare per cdo test: kontrata, 2 banore te verifikuar dhe 1 votim i hapur
  async function deployFixture() {
    const [official, banoriDardani, banoriUlpiane, iPaverifikuar] = await ethers.getSigners();

    const PrishtinaVoton = await ethers.getContractFactory("PrishtinaVoton");
    const contract = await PrishtinaVoton.deploy();

    await contract.verifyResident(banoriDardani.address, DARDANIA);
    await contract.verifyResident(banoriUlpiane.address, ULPIANA);

    // Votimi: 2 pyetje po/jo + 1 pyetje me 3 opsione
    const now = await time.latest();
    await contract.createBallot([2, 2, 3], now, now + SEVEN_DAYS);

    return { contract, official, banoriDardani, banoriUlpiane, iPaverifikuar };
  }

  describe("Zyrtari", function () {
    it("zyrtari eshte ai qe e publikon kontraten", async function () {
      const { contract, official } = await loadFixture(deployFixture);
      expect(await contract.official()).to.equal(official.address);
    });

    it("vetem zyrtari mund te verifikoje banore", async function () {
      const { contract, banoriDardani, iPaverifikuar } = await loadFixture(deployFixture);
      await expect(
        contract.connect(banoriDardani).verifyResident(iPaverifikuar.address, DARDANIA)
      ).to.be.revertedWith("Vetem zyrtari i komunes");
    });

    it("vetem zyrtari mund te krijoje votime", async function () {
      const { contract, banoriDardani } = await loadFixture(deployFixture);
      const now = await time.latest();
      await expect(
        contract.connect(banoriDardani).createBallot([2], now, now + SEVEN_DAYS)
      ).to.be.revertedWith("Vetem zyrtari i komunes");
    });
  });

  describe("Votimi", function () {
    it("banori i verifikuar voton dhe votat numerohen", async function () {
      const { contract, banoriDardani } = await loadFixture(deployFixture);

      await expect(contract.connect(banoriDardani).vote(0, [0, 1, 2]))
        .to.emit(contract, "VoteCast")
        .withArgs(0, banoriDardani.address, DARDANIA);

      expect(Array.from(await contract.results(0, 0), Number)).to.deep.equal([1, 0]);
      expect(Array.from(await contract.results(0, 1), Number)).to.deep.equal([0, 1]);
      expect(Array.from(await contract.results(0, 2), Number)).to.deep.equal([0, 0, 1]);
      expect(await contract.hasVoted(0, banoriDardani.address)).to.equal(true);
    });

    it("numeron pjesemarrjen sipas lagjes", async function () {
      const { contract, banoriDardani, banoriUlpiane } = await loadFixture(deployFixture);

      await contract.connect(banoriDardani).vote(0, [0, 0, 0]);
      await contract.connect(banoriUlpiane).vote(0, [1, 1, 1]);

      expect(await contract.votersByNeighborhood(0, DARDANIA)).to.equal(1);
      expect(await contract.votersByNeighborhood(0, ULPIANA)).to.equal(1);

      const ballot = await contract.getBallot(0);
      expect(ballot.totalVoters).to.equal(2);
    });
  });

  describe("Mbrojtja nga manipulimi", function () {
    it("refuzon banorin e paverifikuar", async function () {
      const { contract, iPaverifikuar } = await loadFixture(deployFixture);
      await expect(
        contract.connect(iPaverifikuar).vote(0, [0, 0, 0])
      ).to.be.revertedWith("Nuk jeni banor i verifikuar");
    });

    it("refuzon voten e dyte te te njejtit banor", async function () {
      const { contract, banoriDardani } = await loadFixture(deployFixture);
      await contract.connect(banoriDardani).vote(0, [0, 0, 0]);
      await expect(
        contract.connect(banoriDardani).vote(0, [1, 1, 1])
      ).to.be.revertedWith("Keni votuar tashme");
    });

    it("refuzon voten pas afatit", async function () {
      const { contract, banoriDardani } = await loadFixture(deployFixture);
      await time.increase(SEVEN_DAYS + 1);
      await expect(
        contract.connect(banoriDardani).vote(0, [0, 0, 0])
      ).to.be.revertedWith("Votimi nuk eshte i hapur");
    });

    it("refuzon voten para fillimit", async function () {
      const { contract, banoriDardani } = await loadFixture(deployFixture);
      const now = await time.latest();
      await contract.createBallot([2], now + 3600, now + SEVEN_DAYS); // fillon pas 1 ore
      await expect(
        contract.connect(banoriDardani).vote(1, [0])
      ).to.be.revertedWith("Votimi nuk eshte i hapur");
    });

    it("refuzon pergjigje te pavlefshme", async function () {
      const { contract, banoriDardani } = await loadFixture(deployFixture);
      await expect(
        contract.connect(banoriDardani).vote(0, [0, 0, 5])
      ).to.be.revertedWith("Opsion i pavlefshem");
      await expect(
        contract.connect(banoriDardani).vote(0, [0, 0])
      ).to.be.revertedWith("Numri i pergjigjeve nuk perputhet");
    });

    it("zyrtari nuk mund te verifikohet si banor", async function () {
      const { contract, official } = await loadFixture(deployFixture);
      await expect(
        contract.verifyResident(official.address, DARDANIA)
      ).to.be.revertedWith("Zyrtari nuk mund te jete banor");
    });

    it("nuk lejon verifikimin e dyfishte", async function () {
      const { contract, banoriDardani } = await loadFixture(deployFixture);
      await expect(
        contract.verifyResident(banoriDardani.address, ULPIANA)
      ).to.be.revertedWith("Banori eshte verifikuar tashme");
    });
  });
});