/**
 * Stoplight Game Nash Equilibrium Demonstration
 * A comprehensive implementation of the two-player stoplight game
 * to demonstrate Nash Equilibrium concepts through interactive gameplay
 * 
 * This implementation includes:
 * - Two-player game logic (Human vs Computer)
 * - Random input generation for computer strategies  
 * - Nash Equilibrium analysis for each game outcome
 * - Comprehensive commenting on every function and logic step
 * - Statistical analysis and game history tracking
 * - Interactive web interface with green/white theme
 */

/**
 * Main StoplightGame class that handles all game logic, statistics, and Nash equilibrium analysis
 */
class StoplightGame {
    /**
     * Initialize the stoplight game with predefined payoff matrices and game state tracking
     * Constructor sets up the fundamental game structure including payoff matrices that define
     * the reward structure creating Nash equilibria when one player goes and the other stops
     */
    constructor() {
        // Payoff matrices defining the game's reward structure
        // These matrices create the Nash equilibrium conditions where (GO,STOP) and (STOP,GO) are stable
        this.payoffMatrices = {
            // Human payoff matrix: [human_strategy][computer_strategy] 
            // Row 0 (GO): [-10 if computer GO (crash), +2 if computer STOP (human wins)]
            // Row 1 (STOP): [+1 if computer GO (safe), +1 if computer STOP (both wait)]
            human: [[-10, 2], [1, 1]],

            // Computer payoff matrix: [human_strategy][computer_strategy]
            // This creates asymmetric payoffs that lead to two pure strategy Nash equilibria
            computer: [[-10, 1], [2, 1]]
        };

        // Available strategies for both players (0=GO, 1=STOP for array indexing)
        this.strategies = ['GO', 'STOP'];

        // Nash equilibria outcomes as defined by game theory analysis
        // These represent stable strategy combinations where no player wants to deviate
        this.nashEquilibria = [
            { human: 'GO', computer: 'STOP', payoffs: [2, 1] },
            { human: 'STOP', computer: 'GO', payoffs: [1, 2] }
        ];

        // Game statistics tracking for analysis and demonstration
        // These statistics help show how Nash equilibria emerge through repeated play
        this.statistics = {
            totalGames: 0,        // Total number of rounds played
            nashCount: 0,         // Number of Nash equilibrium outcomes
            crashCount: 0,        // Number of (GO,GO) crash outcomes  
            deadlockCount: 0,     // Number of (STOP,STOP) deadlock outcomes
            humanWins: 0,         // Rounds where human achieved better payoff
            computerWins: 0       // Rounds where computer achieved better payoff
        };

        // Game history storage for detailed analysis and pattern recognition
        this.gameHistory = [];

        // Current round data for display and analysis
        this.currentRound = null;

        // Initialize the game interface and event listeners
        this.initializeGame();
    }

    /**
     * Initialize all game interface elements and set up event listeners
     * This method connects the game logic to the HTML interface elements
     */
    initializeGame() {
        // Get references to all DOM elements needed for game interaction
        this.elements = {
            // Human player control buttons
            humanGoBtn: document.getElementById('humanGoBtn'),
            humanStopBtn: document.getElementById('humanStopBtn'),

            // Simulation and utility controls
            simulateBtn: document.getElementById('simulateBtn'),
            resetBtn: document.getElementById('resetBtn'),
            exportBtn: document.getElementById('exportBtn'),

            // Display areas for game results and analysis
            gameResults: document.getElementById('gameResults'),
            nashAnalysis: document.getElementById('nashAnalysis'),
            nashExplanation: document.getElementById('nashExplanation'),

            // Payoff matrix visualization
            payoffMatrix: document.getElementById('payoffMatrix'),

            // Statistics display elements
            totalGames: document.getElementById('totalGames'),
            nashCount: document.getElementById('nashCount'),
            nashPercentage: document.getElementById('nashPercentage'),
            crashCount: document.getElementById('crashCount'),
            avgHumanPayoff: document.getElementById('avgHumanPayoff'),
            avgComputerPayoff: document.getElementById('avgComputerPayoff'),

            // History table elements
            historyTable: document.getElementById('historyTable'),
            historyBody: document.getElementById('historyBody'),
            noHistory: document.getElementById('noHistory'),

            // Simulation controls
            simulationCount: document.getElementById('simulationCount'),
            simulationProgress: document.getElementById('simulationProgress'),
            progressFill: document.getElementById('progressFill'),
            progressText: document.getElementById('progressText')
        };

        // Set up event listeners for all interactive elements
        this.setupEventListeners();

        // Initialize the display with default values
        this.updateDisplay();

        // Load any previously saved game data from localStorage
        this.loadGameData();
    }

    /**
     * Set up event listeners for all interactive game elements
     * This method connects user actions to game logic functions
     */
    setupEventListeners() {
        // Human player strategy selection buttons
        // When human clicks GO, play round with human=GO, computer=random
        this.elements.humanGoBtn.addEventListener('click', () => {
            this.playRound(0); // 0 represents GO strategy
        });

        // When human clicks STOP, play round with human=STOP, computer=random  
        this.elements.humanStopBtn.addEventListener('click', () => {
            this.playRound(1); // 1 represents STOP strategy
        });

        // Simulation mode button - runs multiple games with random strategies for both players
        this.elements.simulateBtn.addEventListener('click', () => {
            this.runSimulation();
        });

        // Reset button - clears all game data and statistics
        this.elements.resetBtn.addEventListener('click', () => {
            this.resetGame();
        });

        // Export button - downloads game history as CSV file
        this.elements.exportBtn.addEventListener('click', () => {
            this.exportGameData();
        });

        // Payoff matrix cell click handlers for educational interaction
        this.setupMatrixClickHandlers();
    }

    /**
     * Set up click handlers for payoff matrix cells to provide educational interaction
     * Users can click on matrix cells to see detailed explanations of outcomes
     */
    setupMatrixClickHandlers() {
        // Get all payoff cells in the matrix
        const cells = document.querySelectorAll('.payoff-cell');

        // Add click handler to each cell for educational interaction
        cells.forEach(cell => {
            cell.addEventListener('click', (e) => {
                // Extract row and column from cell ID (format: cell-row-col)
                const [, row, col] = e.target.id.split('-').map(Number);
                this.explainMatrixCell(row, col);
            });
        });
    }

    /**
     * Generate random strategy for computer player (fulfills "random inputs" requirement)
     * This function provides the random behavior needed to demonstrate Nash equilibrium emergence
     * 
     * @returns {number} 0 for GO strategy, 1 for STOP strategy (chosen randomly with equal probability)
     */
    getRandomStrategy() {
        // Use Math.random() to generate random strategy with 50% probability for each option
        // This simulates unpredictable decision-making in real traffic situations
        return Math.floor(Math.random() * 2); // Returns 0 (GO) or 1 (STOP) randomly
    }

    /**
     * Play one round of the stoplight game with human strategy and random computer strategy
     * This is the core game logic that calculates payoffs and determines outcomes
     * 
     * @param {number} humanStrategy - Human player's chosen strategy (0=GO, 1=STOP)
     */
    playRound(humanStrategy) {
        // Generate random computer strategy (this provides the "random inputs" as requested)
        const computerStrategy = this.getRandomStrategy();

        // Calculate payoffs using the predefined payoff matrices
        // Matrix indexing: payoffMatrix[human_strategy][computer_strategy]
        const humanPayoff = this.payoffMatrices.human[humanStrategy][computerStrategy];
        const computerPayoff = this.payoffMatrices.computer[humanStrategy][computerStrategy];

        // Create comprehensive round data object for analysis and display
        const roundData = {
            round: this.statistics.totalGames + 1,
            humanStrategy: this.strategies[humanStrategy],
            computerStrategy: this.strategies[computerStrategy],
            humanPayoff: humanPayoff,
            computerPayoff: computerPayoff,
            timestamp: new Date().toISOString()
        };

        // Determine outcome type and description based on strategy combination
        roundData.outcome = this.determineOutcome(humanStrategy, computerStrategy);
        roundData.description = this.getOutcomeDescription(humanStrategy, computerStrategy);
        roundData.isNash = this.isNashEquilibrium(humanStrategy, computerStrategy);

        // Update game statistics based on the outcome
        this.updateStatistics(roundData);

        // Add round to game history for pattern analysis
        this.gameHistory.push(roundData);

        // Store current round for display
        this.currentRound = roundData;

        // Update all display elements with new game state
        this.updateDisplay();

        // Highlight the current outcome in the payoff matrix
        this.highlightMatrixCell(humanStrategy, computerStrategy);

        // Show detailed Nash equilibrium analysis
        this.showNashAnalysis(humanStrategy, computerStrategy, roundData);

        // Save game data to localStorage for persistence
        this.saveGameData();
    }

    /**
     * Determine the outcome type based on strategy combination
     * This categorizes outcomes for statistical analysis and display
     * 
     * @param {number} humanStrategy - Human strategy (0=GO, 1=STOP)
     * @param {number} computerStrategy - Computer strategy (0=GO, 1=STOP)  
     * @returns {string} Outcome category: 'crash', 'deadlock', 'human_wins', 'computer_wins'
     */
    determineOutcome(humanStrategy, computerStrategy) {
        // Both GO: Crash scenario (worst outcome for both players)
        if (humanStrategy === 0 && computerStrategy === 0) {
            return 'crash';
        }
        // Both STOP: Deadlock scenario (suboptimal but safe)
        else if (humanStrategy === 1 && computerStrategy === 1) {
            return 'deadlock';
        }
        // Human GO, Computer STOP: Nash equilibrium favoring human
        else if (humanStrategy === 0 && computerStrategy === 1) {
            return 'human_wins';
        }
        // Human STOP, Computer GO: Nash equilibrium favoring computer
        else {
            return 'computer_wins';
        }
    }

    /**
     * Generate descriptive text for the outcome based on strategies chosen
     * This provides human-readable explanations for educational purposes
     * 
     * @param {number} humanStrategy - Human strategy choice
     * @param {number} computerStrategy - Computer strategy choice
     * @returns {string} Human-readable description of what happened
     */
    getOutcomeDescription(humanStrategy, computerStrategy) {
        const humanAction = this.strategies[humanStrategy];
        const computerAction = this.strategies[computerStrategy];

        // Generate contextual descriptions based on strategy combinations
        if (humanStrategy === 0 && computerStrategy === 0) {
            return `Both players chose ${humanAction} - CRASH! Both suffer maximum penalty.`;
        } else if (humanStrategy === 1 && computerStrategy === 1) {
            return `Both players chose ${computerAction} - DEADLOCK! Both wait unnecessarily.`;
        } else if (humanStrategy === 0 && computerStrategy === 1) {
            return `Human chose ${humanAction}, Computer chose ${computerAction} - Human proceeds safely!`;
        } else {
            return `Human chose ${humanAction}, Computer chose ${computerAction} - Computer proceeds safely!`;
        }
    }

    /**
     * Determine if the current strategy combination is a Nash Equilibrium
     * Nash equilibrium exists when no player can improve by unilaterally changing strategy
     * 
     * @param {number} humanStrategy - Human strategy choice
     * @param {number} computerStrategy - Computer strategy choice  
     * @returns {boolean} True if this is a Nash equilibrium, false otherwise
     */
    isNashEquilibrium(humanStrategy, computerStrategy) {
        // Nash equilibria occur when strategies are different (one GO, one STOP)
        // This creates stable outcomes where neither player wants to change
        return (humanStrategy + computerStrategy) === 1;
    }

    /**
     * Update game statistics based on the completed round
     * This tracks patterns and frequencies for Nash equilibrium demonstration
     * 
     * @param {Object} roundData - Complete data for the round just played
     */
    updateStatistics(roundData) {
        // Increment total games counter
        this.statistics.totalGames++;

        // Update outcome-specific counters for pattern analysis
        switch (roundData.outcome) {
            case 'crash':
                this.statistics.crashCount++;
                break;
            case 'deadlock':
                this.statistics.deadlockCount++;
                break;
            case 'human_wins':
                this.statistics.humanWins++;
                this.statistics.nashCount++; // This is a Nash equilibrium
                break;
            case 'computer_wins':
                this.statistics.computerWins++;
                this.statistics.nashCount++; // This is a Nash equilibrium
                break;
        }
    }

    /**
     * Update all display elements with current game state and statistics
     * This method refreshes the entire user interface with latest data
     */
    updateDisplay() {
        // Update basic statistics display
        this.elements.totalGames.textContent = this.statistics.totalGames;
        this.elements.nashCount.textContent = this.statistics.nashCount;
        this.elements.crashCount.textContent = this.statistics.crashCount;

        // Calculate and display Nash equilibrium percentage
        const nashPercentage = this.statistics.totalGames > 0 
            ? Math.round((this.statistics.nashCount / this.statistics.totalGames) * 100)
            : 0;
        this.elements.nashPercentage.textContent = `${nashPercentage}%`;

        // Calculate and display average payoffs
        const avgHuman = this.calculateAveragePayoff('human');
        const avgComputer = this.calculateAveragePayoff('computer');
        this.elements.avgHumanPayoff.textContent = avgHuman.toFixed(1);
        this.elements.avgComputerPayoff.textContent = avgComputer.toFixed(1);

        // Update game results display if there's a current round
        if (this.currentRound) {
            this.displayGameResults();
        }

        // Update game history table
        this.updateHistoryTable();
    }

    /**
     * Calculate average payoff for specified player across all games
     * This helps demonstrate the long-term value of different strategies
     * 
     * @param {string} player - 'human' or 'computer'
     * @returns {number} Average payoff for the specified player
     */
    calculateAveragePayoff(player) {
        // Return 0 if no games have been played yet
        if (this.gameHistory.length === 0) return 0;

        // Sum all payoffs for the specified player
        const totalPayoff = this.gameHistory.reduce((sum, game) => {
            return sum + (player === 'human' ? game.humanPayoff : game.computerPayoff);
        }, 0);

        // Return average payoff
        return totalPayoff / this.gameHistory.length;
    }

    /**
     * Display the results of the most recent game round
     * This shows immediate feedback to the player about the outcome
     */
    displayGameResults() {
        const round = this.currentRound;

        // Create HTML structure for displaying round results
        const resultsHTML = `
            <div class="result-summary">
                <div class="player-result">
                    <div class="player-name">Human Player</div>
                    <div class="player-strategy">${round.humanStrategy}</div>
                    <div class="player-payoff">${round.humanPayoff > 0 ? '+' : ''}${round.humanPayoff}</div>
                </div>
                <div class="player-result">
                    <div class="player-name">Computer Player</div>
                    <div class="player-strategy">${round.computerStrategy}</div>
                    <div class="player-payoff">${round.computerPayoff > 0 ? '+' : ''}${round.computerPayoff}</div>
                </div>
            </div>
            <div class="outcome-description">
                ${round.description}
            </div>
        `;

        // Update the game results display area
        this.elements.gameResults.innerHTML = resultsHTML;
    }

    /**
     * Highlight the current outcome in the payoff matrix for visual feedback
     * This helps users understand which cell of the matrix was just played
     * 
     * @param {number} humanStrategy - Human strategy that was played
     * @param {number} computerStrategy - Computer strategy that was played
     */
    highlightMatrixCell(humanStrategy, computerStrategy) {
        // Clear any existing highlighting
        document.querySelectorAll('.matrix-cell').forEach(cell => {
            cell.classList.remove('current-outcome');
        });

        // Highlight the cell corresponding to the strategies just played
        const cellId = `cell-${humanStrategy}-${computerStrategy}`;
        const cell = document.getElementById(cellId);
        if (cell) {
            cell.classList.add('current-outcome');
        }
    }

    /**
     * Show detailed Nash equilibrium analysis for the current round
     * This provides educational explanation of why the outcome is/isn't a Nash equilibrium
     * 
     * @param {number} humanStrategy - Human strategy choice
     * @param {number} computerStrategy - Computer strategy choice
     * @param {Object} roundData - Complete round data for analysis
     */
    showNashAnalysis(humanStrategy, computerStrategy, roundData) {
        // Make the Nash analysis section visible
        this.elements.nashAnalysis.style.display = 'block';

        // Generate detailed Nash equilibrium analysis
        const analysis = this.generateNashAnalysis(humanStrategy, computerStrategy, roundData);

        // Update the Nash explanation display
        this.elements.nashExplanation.innerHTML = analysis;
    }

    /**
     * Generate comprehensive Nash equilibrium analysis text
     * This explains the game theory concepts behind each outcome
     * 
     * @param {number} humanStrategy - Human strategy choice  
     * @param {number} computerStrategy - Computer strategy choice
     * @param {Object} roundData - Round data including payoffs
     * @returns {string} HTML formatted Nash equilibrium analysis
     */
    generateNashAnalysis(humanStrategy, computerStrategy, roundData) {
        const isNash = roundData.isNash;
        const humanAction = this.strategies[humanStrategy];
        const computerAction = this.strategies[computerStrategy];

        // Start with Nash equilibrium status indicator
        let analysis = `
            <div class="nash-status ${isNash ? 'nash-equilibrium' : 'not-nash'}">
                ${isNash ? '✅ This IS a Nash Equilibrium!' : '❌ This is NOT a Nash Equilibrium'}
            </div>
            <div class="nash-explanation">
        `;

        if (isNash) {
            // Explain why this is a Nash equilibrium
            analysis += `
                <p><strong>Why this is stable:</strong></p>
                <ul>
                    <li><strong>Human Analysis:</strong> Chose ${humanAction} and got ${roundData.humanPayoff}. 
                        If human switched to ${this.strategies[1-humanStrategy]}, they would get 
                        ${this.payoffMatrices.human[1-humanStrategy][computerStrategy]} (worse or equal).</li>
                    <li><strong>Computer Analysis:</strong> Chose ${computerAction} and got ${roundData.computerPayoff}. 
                        If computer switched to ${this.strategies[1-computerStrategy]}, it would get 
                        ${this.payoffMatrices.computer[humanStrategy][1-computerStrategy]} (worse or equal).</li>
                </ul>
                <p><strong>Conclusion:</strong> Neither player wants to change their strategy unilaterally. 
                This outcome is self-enforcing and stable.</p>
            `;
        } else {
            // Explain why this is not a Nash equilibrium
            if (humanStrategy === 0 && computerStrategy === 0) {
                // Both GO - crash scenario
                analysis += `
                    <p><strong>Why this is unstable:</strong></p>
                    <ul>
                        <li>Both players got ${roundData.humanPayoff} points (crash penalty)</li>
                        <li>Either player could switch to STOP and get +1 point instead</li>
                        <li>This creates strong incentive for both players to deviate</li>
                    </ul>
                    <p><strong>Conclusion:</strong> This outcome is unstable because both players 
                    have strong incentive to change strategy.</p>
                `;
            } else {
                // Both STOP - deadlock scenario  
                analysis += `
                    <p><strong>Why this is unstable:</strong></p>
                    <ul>
                        <li>Both players got ${roundData.humanPayoff} point (inefficient waiting)</li>
                        <li>Either player could switch to GO and get +2 points instead</li>
                        <li>This creates incentive for players to deviate to better outcomes</li>
                    </ul>
                    <p><strong>Conclusion:</strong> While safe, this outcome is inefficient. 
                    Players have incentive to switch to GO for better payoffs.</p>
                `;
            }
        }

        analysis += '</div>';
        return analysis;
    }

    /**
     * Update the game history table with all played rounds
     * This provides a complete record of all games for pattern analysis
     */
    updateHistoryTable() {
        const tbody = this.elements.historyBody;
        const noHistory = this.elements.noHistory;

        // Show/hide elements based on whether games have been played
        if (this.gameHistory.length === 0) {
            this.elements.historyTable.style.display = 'none';
            noHistory.style.display = 'block';
            return;
        }

        this.elements.historyTable.style.display = 'table';
        noHistory.style.display = 'none';

        // Clear existing table rows
        tbody.innerHTML = '';

        // Add row for each game in reverse order (newest first)
        this.gameHistory.slice().reverse().forEach(game => {
            const row = tbody.insertRow();

            // Add cells with game data
            row.insertCell(0).textContent = game.round;
            row.insertCell(1).textContent = game.humanStrategy;
            row.insertCell(2).textContent = game.computerStrategy;
            row.insertCell(3).textContent = game.humanPayoff;
            row.insertCell(4).textContent = game.computerPayoff;

            // Nash equilibrium indicator with styling
            const nashCell = row.insertCell(5);
            nashCell.innerHTML = `<span class="nash-indicator ${game.isNash ? 'nash-yes' : 'nash-no'}">
                ${game.isNash ? 'Yes' : 'No'}
            </span>`;

            row.insertCell(6).textContent = game.outcome.replace('_', ' ');
        });
    }

    /**
     * Run simulation mode with multiple games using random strategies for both players
     * This demonstrates how Nash equilibria emerge through repeated random play
     */
    async runSimulation() {
        // Get number of games to simulate from user input
        const gameCount = parseInt(this.elements.simulationCount.value) || 10;

        // Disable simulation button during execution
        this.elements.simulateBtn.disabled = true;
        this.elements.simulateBtn.textContent = 'Running...';

        // Show progress bar
        this.elements.simulationProgress.style.display = 'block';

        // Run games with delay for visual feedback
        for (let i = 0; i < gameCount; i++) {
            // Generate random strategies for both players (fulfills "random inputs" requirement)
            const humanStrategy = this.getRandomStrategy();
            const computerStrategy = this.getRandomStrategy();

            // Calculate payoffs and create round data
            const humanPayoff = this.payoffMatrices.human[humanStrategy][computerStrategy];
            const computerPayoff = this.payoffMatrices.computer[humanStrategy][computerStrategy];

            const roundData = {
                round: this.statistics.totalGames + 1,
                humanStrategy: this.strategies[humanStrategy],
                computerStrategy: this.strategies[computerStrategy],
                humanPayoff: humanPayoff,
                computerPayoff: computerPayoff,
                outcome: this.determineOutcome(humanStrategy, computerStrategy),
                description: this.getOutcomeDescription(humanStrategy, computerStrategy),
                isNash: this.isNashEquilibrium(humanStrategy, computerStrategy),
                timestamp: new Date().toISOString()
            };

            // Update statistics and history
            this.updateStatistics(roundData);
            this.gameHistory.push(roundData);

            // Update progress bar
            const progress = ((i + 1) / gameCount) * 100;
            this.elements.progressFill.style.width = `${progress}%`;
            this.elements.progressText.textContent = `Game ${i + 1} / ${gameCount}`;

            // Small delay for visual feedback
            await new Promise(resolve => setTimeout(resolve, 50));
        }

        // Update display with simulation results
        this.updateDisplay();

        // Hide progress bar and re-enable button
        this.elements.simulationProgress.style.display = 'none';
        this.elements.simulateBtn.disabled = false;
        this.elements.simulateBtn.textContent = 'Run Simulation';

        // Save updated game data
        this.saveGameData();

        // Show summary of simulation results
        this.showSimulationSummary(gameCount);
    }

    /**
     * Show summary of simulation results for educational insight
     * This helps demonstrate Nash equilibrium emergence patterns
     * 
     * @param {number} gameCount - Number of games that were simulated
     */
    showSimulationSummary(gameCount) {
        const nashPercentage = Math.round((this.statistics.nashCount / this.statistics.totalGames) * 100);

        // Create summary message showing Nash equilibrium emergence
        const summary = `
            Simulation Complete! 
            Ran ${gameCount} games with random strategies for both players.

            Nash Equilibria: ${this.statistics.nashCount} / ${this.statistics.totalGames} games (${nashPercentage}%)

            This demonstrates how Nash Equilibria naturally emerge as common outcomes 
            even when players choose randomly!
        `;

        // Display summary (could be enhanced with modal or notification)
        alert(summary);
    }

    /**
     * Explain what happens in a specific payoff matrix cell when clicked
     * This provides educational interaction with the game theory matrix
     * 
     * @param {number} row - Human strategy (0=GO, 1=STOP)
     * @param {number} col - Computer strategy (0=GO, 1=STOP)
     */
    explainMatrixCell(row, col) {
        const humanStrategy = this.strategies[row];
        const computerStrategy = this.strategies[col];
        const humanPayoff = this.payoffMatrices.human[row][col];
        const computerPayoff = this.payoffMatrices.computer[row][col];
        const isNash = this.isNashEquilibrium(row, col);

        // Create detailed explanation of the selected outcome
        const explanation = `
            Outcome: Human ${humanStrategy}, Computer ${computerStrategy}

            Payoffs: Human gets ${humanPayoff}, Computer gets ${computerPayoff}

            ${isNash ? 
                'This IS a Nash Equilibrium - neither player wants to change strategy.' :
                'This is NOT a Nash Equilibrium - at least one player would want to change.'
            }

            ${this.getOutcomeDescription(row, col)}
        `;

        // Display explanation (could be enhanced with better UI)
        alert(explanation);
    }

    /**
     * Reset all game data and statistics to initial state
     * This allows users to start fresh analysis
     */
    resetGame() {
        // Confirm reset action with user
        if (!confirm('Are you sure you want to reset all game data? This cannot be undone.')) {
            return;
        }

        // Reset all statistics to zero
        this.statistics = {
            totalGames: 0,
            nashCount: 0,
            crashCount: 0,
            deadlockCount: 0,
            humanWins: 0,
            computerWins: 0
        };

        // Clear game history and current round
        this.gameHistory = [];
        this.currentRound = null;

        // Reset display to initial state
        this.elements.gameResults.innerHTML = '<p class="result-prompt">Choose a strategy to start playing!</p>';
        this.elements.nashAnalysis.style.display = 'none';

        // Clear matrix highlighting
        document.querySelectorAll('.matrix-cell').forEach(cell => {
            cell.classList.remove('current-outcome');
        });

        // Update all display elements
        this.updateDisplay();

        // Clear saved data from localStorage
        localStorage.removeItem('stoplightGameData');
    }

    /**
     * Export game history data as CSV file for external analysis
     * This allows users to perform detailed statistical analysis of results
     */
    exportGameData() {
        // Check if there's data to export
        if (this.gameHistory.length === 0) {
            alert('No game data to export. Play some games first!');
            return;
        }

        // Create CSV header
        const headers = ['Round', 'Human Strategy', 'Computer Strategy', 'Human Payoff', 'Computer Payoff', 'Nash Equilibrium', 'Outcome', 'Timestamp'];

        // Convert game history to CSV format
        const csvContent = [
            headers.join(','),
            ...this.gameHistory.map(game => [
                game.round,
                game.humanStrategy,
                game.computerStrategy,
                game.humanPayoff,
                game.computerPayoff,
                game.isNash ? 'Yes' : 'No',
                game.outcome.replace('_', ' '),
                game.timestamp
            ].join(','))
        ].join('\n');

        // Create and trigger download
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `stoplight-game-data-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    /**
     * Save current game data to localStorage for persistence across sessions
     * This preserves user's game history and statistics
     */
    saveGameData() {
        const gameData = {
            statistics: this.statistics,
            gameHistory: this.gameHistory,
            lastUpdated: new Date().toISOString()
        };

        try {
            localStorage.setItem('stoplightGameData', JSON.stringify(gameData));
        } catch (error) {
            console.warn('Could not save game data to localStorage:', error);
        }
    }

    /**
     * Load previously saved game data from localStorage
     * This restores user's previous game session if available
     */
    loadGameData() {
        try {
            const savedData = localStorage.getItem('stoplightGameData');
            if (savedData) {
                const gameData = JSON.parse(savedData);

                // Restore statistics and game history
                this.statistics = gameData.statistics || this.statistics;
                this.gameHistory = gameData.gameHistory || [];

                // Update display with loaded data
                this.updateDisplay();
            }
        } catch (error) {
            console.warn('Could not load game data from localStorage:', error);
        }
    }
}

/**
 * Initialize the game when DOM is fully loaded
 * This starts the application and makes it ready for user interaction
 */
document.addEventListener('DOMContentLoaded', function() {
    // Create new instance of the stoplight game
    // This automatically initializes all game logic and interface elements
    const game = new StoplightGame();

    // Add game instance to window for debugging purposes (optional)
    window.stoplightGame = game;

    // Log successful initialization
    console.log('Stoplight Nash Equilibrium Game initialized successfully');
    console.log('Game features:');
    console.log('- Two-player gameplay (Human vs Computer with random strategies)');  
    console.log('- Nash Equilibrium analysis for each round');
    console.log('- Comprehensive statistics tracking');
    console.log('- Interactive payoff matrix');
    console.log('- Simulation mode with random inputs');
    console.log('- Data export and persistence');
});