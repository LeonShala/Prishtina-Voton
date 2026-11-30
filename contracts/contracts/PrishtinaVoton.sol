// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title Prishtina Voton
/// @notice Votim konsultativ komunal ne blockchain per banoret e Prishtines.
///         Zyrtari i komunes verifikon banoret; vetem banoret e verifikuar votojne, nje here per votim.
contract PrishtinaVoton {
    // ---------------------------------------------------------------
    // Te dhenat
    // ---------------------------------------------------------------

    /// @notice Adresa e zyrtarit te komunes (ai qe e publikon kontraten)
    address public official;

    struct Resident {
        bool verified;
        uint8 neighborhood; // kodi i lagjes (p.sh. 1 = Dardania, 2 = Ulpiana ...)
    }

    struct Ballot {
        uint64 start;                // koha e fillimit (unix timestamp)
        uint64 end;                  // koha e mbarimit (unix timestamp)
        uint8[] optionsPerQuestion;  // sa opsione ka secila pyetje, p.sh. [2, 2, 3]
        uint256 totalVoters;         // sa banore kane votuar
    }

    mapping(address => Resident) public residents;
    Ballot[] private ballots;

    /// @notice ballotId => adresa => a ka votuar
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    /// @dev ballotId => pyetja => opsioni => numri i votave
    mapping(uint256 => mapping(uint8 => mapping(uint8 => uint256))) private voteCounts;

    /// @notice ballotId => lagjja => sa banore nga ajo lagje kane votuar
    mapping(uint256 => mapping(uint8 => uint256)) public votersByNeighborhood;

    // ---------------------------------------------------------------
    // Event-et (frontend-i i lexon per statistikat live)
    // ---------------------------------------------------------------

    event ResidentVerified(address indexed resident, uint8 neighborhood);
    event BallotCreated(uint256 indexed ballotId, uint64 start, uint64 end);
    event VoteCast(uint256 indexed ballotId, address indexed voter, uint8 neighborhood);

    // ---------------------------------------------------------------
    // Kufizimet
    // ---------------------------------------------------------------

    modifier onlyOfficial() {
        require(msg.sender == official, "Vetem zyrtari i komunes");
        _;
    }

    constructor() {
        official = msg.sender;
    }

    // ---------------------------------------------------------------
    // Funksionet e zyrtarit
    // ---------------------------------------------------------------

    /// @notice Zyrtari e verifikon banorin pasi e aprovon ne panel (hapi 2-3 i rrjedhes)
    function verifyResident(address resident, uint8 neighborhood) external onlyOfficial {
        require(resident != address(0), "Adrese e pavlefshme");
        require(resident != official, "Zyrtari nuk mund te jete banor");
        require(!residents[resident].verified, "Banori eshte verifikuar tashme");

        residents[resident] = Resident({verified: true, neighborhood: neighborhood});
        emit ResidentVerified(resident, neighborhood);
    }

    /// @notice Krijon nje votim te ri. Teksti i pyetjeve ruhet ne MongoDB; ketu ruhet vetem struktura.
    /// @param optionsPerQuestion sa opsione ka secila pyetje, p.sh. [2, 2, 3] per 2 po/jo + 1 me 3 opsione
    function createBallot(uint8[] calldata optionsPerQuestion, uint64 start, uint64 end)
        external
        onlyOfficial
        returns (uint256 ballotId)
    {
        require(optionsPerQuestion.length > 0, "Duhet te pakten nje pyetje");
        require(end > start, "Afati i pavlefshem");
        for (uint256 i = 0; i < optionsPerQuestion.length; i++) {
            require(optionsPerQuestion[i] >= 2, "Cdo pyetje ka te pakten 2 opsione");
        }

        ballotId = ballots.length;
        ballots.push();
        Ballot storage b = ballots[ballotId];
        b.start = start;
        b.end = end;
        b.optionsPerQuestion = optionsPerQuestion;

        emit BallotCreated(ballotId, start, end);
    }

    // ---------------------------------------------------------------
    // Votimi
    // ---------------------------------------------------------------

    /// @notice Banori voton: nje pergjigje per secilen pyetje (indeksi i opsionit, duke filluar nga 0)
    function vote(uint256 ballotId, uint8[] calldata answers) external {
        Resident memory r = residents[msg.sender];

        // Rregulli 1: vetem banoret e verifikuar
        require(r.verified, "Nuk jeni banor i verifikuar");
        require(ballotId < ballots.length, "Votimi nuk ekziston");

        Ballot storage b = ballots[ballotId];

        // Rregulli 2: vetem kur votimi eshte i hapur
        require(block.timestamp >= b.start && block.timestamp <= b.end, "Votimi nuk eshte i hapur");

        // Rregulli 3: vetem nje here
        require(!hasVoted[ballotId][msg.sender], "Keni votuar tashme");

        require(answers.length == b.optionsPerQuestion.length, "Numri i pergjigjeve nuk perputhet");

        for (uint256 i = 0; i < answers.length; i++) {
            require(answers[i] < b.optionsPerQuestion[i], "Opsion i pavlefshem");
            voteCounts[ballotId][uint8(i)][answers[i]] += 1;
        }

        hasVoted[ballotId][msg.sender] = true;
        b.totalVoters += 1;
        votersByNeighborhood[ballotId][r.neighborhood] += 1;

        emit VoteCast(ballotId, msg.sender, r.neighborhood);
    }

    // ---------------------------------------------------------------
    // Leximi i rezultateve (falas, pa transaksion)
    // ---------------------------------------------------------------

    /// @notice Numri i votave per secilin opsion te nje pyetjeje
    function results(uint256 ballotId, uint8 question) external view returns (uint256[] memory counts) {
        require(ballotId < ballots.length, "Votimi nuk ekziston");
        Ballot storage b = ballots[ballotId];
        require(question < b.optionsPerQuestion.length, "Pyetje e pavlefshme");

        uint8 optionCount = b.optionsPerQuestion[question];
        counts = new uint256[](optionCount);
        for (uint8 o = 0; o < optionCount; o++) {
            counts[o] = voteCounts[ballotId][question][o];
        }
    }

    function getBallot(uint256 ballotId)
        external
        view
        returns (uint64 start, uint64 end, uint8[] memory optionsPerQuestion, uint256 totalVoters)
    {
        require(ballotId < ballots.length, "Votimi nuk ekziston");
        Ballot storage b = ballots[ballotId];
        return (b.start, b.end, b.optionsPerQuestion, b.totalVoters);
    }

    function ballotCount() external view returns (uint256) {
        return ballots.length;
    }
}