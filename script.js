/* ===== CONFIGURATION & CONSTANTS ===== */
const P = new Pokedex.Pokedex();
const MAX_POKEMON_ID = 1025;
const MOVES_PER_PAGE = 10;

// Type colors for move buttons
const TYPE_COLORS = {
    normal: '#A8A77A',
    fire: '#EE8130',
    water: '#6390F0',
    electric: '#F7D02C',
    grass: '#7AC74C',
    ice: '#96D9D6',
    fighting: '#c23f28ff',
    poison: '#A33EA1',
    ground: '#E2BF65',
    flying: '#A98FF3',
    psychic: '#F95587',
    bug: '#A6B91A',
    rock: '#B6A136',
    ghost: '#735797',
    dragon: '#8835fcff',
    dark: '#705746',
    steel: '#B7B7CE',
    fairy: '#D685AD'
};

/* ===== GENERATION FILTERS ===== */
const GENERATION_RANGES = {
    1: { start: 1, end: 151 },
    2: { start: 152, end: 251 },
    3: { start: 252, end: 386 },
    4: { start: 387, end: 493 },
    5: { start: 494, end: 649 },
    6: { start: 650, end: 721 },
    7: { start: 722, end: 809 },
    8: { start: 810, end: 905 },
    9: { start: 906, end: 1025 }
};

/* ===== UTILITY FUNCTIONS ===== */
function filterGen(gen) {
    const range = GENERATION_RANGES[gen];
    if (!range) {
        console.error('Invalid generation number. Please enter a number between 1 and 9.');
        return;
    }

    for (let i = range.start; i <= range.end; i++) {
        P.getPokemonByName(i)
            .then(response => console.log(response))
            .catch(error => console.error('Error fetching Pokémon data:', error));
    }
}

function FindMon(input) {
    P.getPokemonByName(input)
        .then(response => console.log(response))
        .catch(error => console.error('Error fetching Pokémon data:', error));
}

/* ===== MAIN DISPLAY FUNCTION ===== */
function displayMon(name) {
    P.getPokemonByName(name)
        .then(response => {
            showPokemonCard();
            updateNavigation(response.id);
            populatePokemonInfo(response);
            addEvolutionInfo(response);
            drawStatGraph(response.stats);
            populateStatTable(response.stats);
            setupMovesDisplay(response.moves);
        })
        .catch(error => console.error('Error fetching Pokémon data:', error));
}

function showPokemonCard() {
    document.getElementById('pokemonCard').style.display = 'flex';
    document.getElementById('movesCard').style.display = 'block';
    document.getElementById('navigation').style.display = 'block';
}

function populatePokemonInfo(pokemonData) {
    const pokemonInfo = document.getElementById('pokemonInfo');
    pokemonInfo.innerHTML = '';

    const nameElem = document.createElement('h3');
    nameElem.textContent = pokemonData.name.charAt(0).toUpperCase() + pokemonData.name.slice(1);

    const img = document.createElement('img');
    img.src = pokemonData.sprites.front_default;
    img.alt = pokemonData.name;

    pokemonInfo.appendChild(nameElem);
    pokemonInfo.appendChild(img);
}

/* ===== NAVIGATION ===== */
function updateNavigation(currentId) {
    const dexNumber = document.getElementById('dexNumber');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    dexNumber.textContent = `#${currentId.toString().padStart(3, '0')}`;

    prevBtn.disabled = currentId <= 1;
    nextBtn.disabled = currentId >= MAX_POKEMON_ID;

    prevBtn.onclick = () => currentId > 1 && displayMon(currentId - 1);
    nextBtn.onclick = () => currentId < MAX_POKEMON_ID && displayMon(currentId + 1);
}

/* ===== EVOLUTION SYSTEM ===== */
function addEvolutionInfo(pokemonData) {
    P.getPokemonSpeciesByName(pokemonData.name)
        .then(speciesData => {
            if (speciesData.evolution_chain) {
                fetch(speciesData.evolution_chain.url)
                    .then(response => response.json())
                    .then(evolutionData => {
                        const evolutionInfo = parseEvolutionChain(evolutionData, pokemonData.name);
                        if (evolutionInfo.evolvesFrom || evolutionInfo.evolvesTo.length > 0) {
                            createEvolutionUI(evolutionInfo, pokemonData);
                        }
                    })
                    .catch(error => console.error('Error fetching evolution chain:', error));
            }
        })
        .catch(error => console.error('Error fetching species data:', error));
}

function parseEvolutionChain(chain, currentPokemon) {
    const result = { evolvesFrom: null, evolvesTo: [] };

    function traverseChain(node, path = []) {
        const pokemonName = node.species.name;
        path.push(pokemonName);

        const currentIndex = path.indexOf(currentPokemon);

        if (currentIndex > 0) {
            result.evolvesFrom = path[currentIndex - 1];
        }

        if (currentIndex >= 0 && currentIndex < path.length - 1) {
            result.evolvesTo = path.slice(currentIndex + 1);
        }

        if (node.evolves_to && node.evolves_to.length > 0) {
            node.evolves_to.forEach(nextEvolution => traverseChain(nextEvolution, [...path]));
        }
    }

    traverseChain(chain.chain);
    return result;
}

function createEvolutionUI(evolutionInfo, pokemonData) {
    const evolutionDiv = document.createElement('div');
    evolutionDiv.className = 'evolution-info';

    const evolutionContainer = document.createElement('div');
    evolutionContainer.style.display = 'flex';
    evolutionContainer.style.justifyContent = 'center';
    evolutionContainer.style.gap = '1rem';
    evolutionContainer.style.flexWrap = 'wrap';

    if (evolutionInfo.evolvesFrom) {
        const fromDiv = document.createElement('div');
        fromDiv.textContent = 'Evolves from: ';

        const fromBtn = document.createElement('button');
        fromBtn.className = 'evolution-link';
        fromBtn.textContent = evolutionInfo.evolvesFrom.charAt(0).toUpperCase() + evolutionInfo.evolvesFrom.slice(1);
        fromBtn.onclick = () => displayMon(evolutionInfo.evolvesFrom);

        fromDiv.appendChild(fromBtn);
        evolutionContainer.appendChild(fromDiv);
    }

    if (evolutionInfo.evolvesTo.length > 0) {
        const toDiv = document.createElement('div');
        toDiv.textContent = 'Evolves to: ';

        evolutionInfo.evolvesTo.forEach((evo, index) => {
            const toBtn = document.createElement('button');
            toBtn.className = 'evolution-link';
            toBtn.textContent = evo.charAt(0).toUpperCase() + evo.slice(1);
            toBtn.onclick = () => displayMon(evo);

            toDiv.appendChild(toBtn);

            if (index < evolutionInfo.evolvesTo.length - 1) {
                toDiv.appendChild(document.createTextNode(', '));
            }
        });

        evolutionContainer.appendChild(toDiv);
    }

    evolutionDiv.appendChild(evolutionContainer);
    document.getElementById('pokemonInfo').appendChild(evolutionDiv);
}

/* ===== STATS SYSTEM ===== */
function populateStatTable(stats) {
    const tbody = document.getElementById('statsTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    stats.forEach(stat => {
        const row = document.createElement('tr');

        const nameCell = document.createElement('td');
        nameCell.textContent = stat.stat.name;

        const baseCell = document.createElement('td');
        const roundedBase = 5 * Math.round(stat.base_stat / 5);
        baseCell.textContent = roundedBase;

        const bonusCell = document.createElement('td');
        bonusCell.textContent = 0;

        const bonusReceivedCell = document.createElement('td');
        bonusReceivedCell.textContent = stat.stat.name === "hp"
            ? health(roundedBase)
            : "+" + statsCalc(roundedBase);

        row.appendChild(nameCell);
        row.appendChild(baseCell);
        row.appendChild(bonusCell);
        row.appendChild(bonusReceivedCell);

        tbody.appendChild(row);
    });
}

function drawStatGraph(stats) {
    const canvas = document.getElementById('statChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.style.display = 'block';
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const labels = stats.map((stat, index) => {
        const statNames = ['HP', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed'];
        const roundedValue = 5 * Math.round(stat.base_stat / 5);
        return `${statNames[index]}: ${roundedValue}`;
    });

    const values = stats.map(stat => 5 * Math.round(stat.base_stat / 5));
    const maxStat = 252;
    const centerX = 150, centerY = 150, radius = 100;
    const angleStep = (2 * Math.PI) / values.length;

    // Draw web grid
    ctx.strokeStyle = '#bbb';
    ctx.lineWidth = 1;
    for (let r = 0.25; r <= 1; r += 0.25) {
        ctx.beginPath();
        for (let i = 0; i < values.length; i++) {
            const angle = i * angleStep - Math.PI / 2;
            const x = centerX + Math.cos(angle) * radius * r;
            const y = centerY + Math.sin(angle) * radius * r;
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
    }

    // Draw axes and labels
    ctx.font = '12px Arial';
    ctx.fillStyle = '#222';
    for (let i = 0; i < values.length; i++) {
        const angle = i * angleStep - Math.PI / 2;
        const x = centerX + Math.cos(angle) * (radius + 20);
        const y = centerY + Math.sin(angle) * (radius + 20);
        ctx.fillText(labels[i], x - 15, y + 5);

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius);
        ctx.strokeStyle = '#ccc';
        ctx.stroke();
    }

    // Draw stat polygon
    ctx.beginPath();
    for (let i = 0; i < values.length; i++) {
        const value = Math.min(values[i], maxStat);
        const angle = i * angleStep - Math.PI / 2;
        const x = centerX + Math.cos(angle) * (radius * value / maxStat);
        const y = centerY + Math.sin(angle) * (radius * value / maxStat);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = '#e5555575';
    ctx.strokeStyle = '#e55555ff';
    ctx.fill();
    ctx.stroke();
}

/* ===== MOVES SYSTEM ===== */
function setupMovesDisplay(moves) {
    let currentPage = 1;
    let selectedMethod = 'all';

    const movesContent = document.getElementById('movesContent');
    movesContent.innerHTML = '';

    // Create filter dropdown
    const methodDiv = document.createElement('div');
    const methodLabel = document.createElement('label');
    methodLabel.textContent = 'Filter by: ';
    const methodSelect = document.createElement('select');
    methodSelect.id = 'moveMethodSelect';

    const methodOptions = [
        { value: 'all', text: 'All Methods' },
        { value: 'level-up', text: 'Level Up' },
        { value: 'machine', text: 'Machine (TM/HM/TR)' },
        { value: 'egg', text: 'Egg' },
        { value: 'tutor', text: 'Tutor' },
        { value: 'stadium-surfing-pikachu', text: 'Stadium Surfing Pikachu' },
        { value: 'form-change', text: 'Form Change' }
    ];

    methodOptions.forEach(opt => {
        const option = document.createElement('option');
        option.value = opt.value;
        option.textContent = opt.text;
        methodSelect.appendChild(option);
    });

    methodLabel.appendChild(methodSelect);
    methodDiv.appendChild(methodLabel);
    movesContent.appendChild(methodDiv);

    const movesList = document.createElement('ul');
    const navDiv = document.createElement('div');

    function getFilteredMoves() {
        if (selectedMethod === 'all') return moves;

        let filtered = moves.filter(moveObj =>
            moveObj.version_group_details.some(vgd => vgd.move_learn_method.name === selectedMethod)
        );

        if (selectedMethod === 'level-up') {
            filtered = filtered.map(moveObj => {
                const levels = moveObj.version_group_details
                    .filter(vgd => vgd.move_learn_method.name === 'level-up')
                    .map(vgd => vgd.level_learned_at);
                const minLevel = levels.length ? Math.min(...levels) : 0;
                return { ...moveObj, minLevel };
            });
            filtered.sort((a, b) => a.minLevel - b.minLevel);
        }

        return filtered;
    }

    function renderMovesPage(page) {
        const filteredMoves = getFilteredMoves();
        movesList.innerHTML = '';
        const totalPages = Math.ceil(filteredMoves.length / MOVES_PER_PAGE);
        const start = (page - 1) * MOVES_PER_PAGE;
        const end = Math.min(start + MOVES_PER_PAGE, filteredMoves.length);

        for (let i = start; i < end; i++) {
            const li = document.createElement('li');
            const moveButton = document.createElement('button');
            moveButton.className = 'move-btn';

            moveButton.textContent = selectedMethod === 'level-up'
                ? `${filteredMoves[i].move.name} (Level ${filteredMoves[i].minLevel})`
                : filteredMoves[i].move.name;

            moveButton.onclick = () => showMoveInfo(filteredMoves[i].move.name);

            // Set move type color
            P.getMoveByName(filteredMoves[i].move.name)
                .then(moveData => {
                    const typeColor = moveData.type && TYPE_COLORS[moveData.type.name]
                        ? TYPE_COLORS[moveData.type.name]
                        : '#4CAF50';
                    moveButton.style.backgroundColor = typeColor;
                })
                .catch(err => console.error('Error fetching move type for color:', err));

            li.appendChild(moveButton);
            movesList.appendChild(li);
        }

        renderPagination(navDiv, page, totalPages);
    }

    function renderPagination(navDiv, page, totalPages) {
        navDiv.innerHTML = '';

        if (totalPages > 1) {
            const prevBtn = document.createElement('button');
            prevBtn.textContent = 'Previous';
            prevBtn.disabled = page === 1;
            prevBtn.onclick = () => {
                if (currentPage > 1) {
                    currentPage--;
                    renderMovesPage(currentPage);
                }
            };

            const pageInfo = document.createElement('span');
            pageInfo.textContent = ` Page ${page} of ${totalPages} `;

            const nextBtn = document.createElement('button');
            nextBtn.textContent = 'Next';
            nextBtn.disabled = page === totalPages;
            nextBtn.onclick = () => {
                if (currentPage < totalPages) {
                    currentPage++;
                    renderMovesPage(currentPage);
                }
            };

            navDiv.appendChild(prevBtn);
            navDiv.appendChild(pageInfo);
            navDiv.appendChild(nextBtn);
        }
    }

    methodSelect.addEventListener('change', e => {
        selectedMethod = e.target.value;
        currentPage = 1;
        renderMovesPage(currentPage);
    });

    movesContent.appendChild(movesList);
    movesContent.appendChild(navDiv);
    renderMovesPage(currentPage);
}

/* ===== MOVE MODAL ===== */
function showMoveInfo(moveName) {
    P.getMoveByName(moveName)
        .then(moveData => {
            const modal = document.getElementById('moveModal') || createMoveModal();
            const modalContent = modal.querySelector('.modal-content');

            let html = `<h3>${moveData.name.charAt(0).toUpperCase() + moveData.name.slice(1)}</h3>`;

            if (moveData.type) {
                html += `<p><strong>Type:</strong> ${moveData.type.name.charAt(0).toUpperCase() + moveData.type.name.slice(1)}</p>`;
            }

            if (moveData.power) {
                html += `<p><strong>Power:</strong> ${atkDice(moveData.power)}</p>`;
            }

            if (moveData.accuracy) {
                html += `<p><strong>Accuracy:</strong> ${moveData.accuracy}%</p>`;
            }

            if (moveData.pp) {
                html += `<p><strong>PP:</strong> ${moveData.pp}</p>`;
            }

            if (moveData.effect_entries && moveData.effect_entries.length > 0) {
                const effectEntry = moveData.effect_entries.find(e => e.language.name === 'en');
                if (effectEntry) {
                    let effectText = effectEntry.effect;
                    if (moveData.effect_chance) {
                        effectText = effectText.replace(/\$effect_chance/g, moveData.effect_chance);
                    }
                    html += `<p><strong>Effect:</strong> ${effectText}</p>`;
                }
            }

            if (moveData.damage_class) {
                html += `<p><strong>Category:</strong> ${moveData.damage_class.name.charAt(0).toUpperCase() + moveData.damage_class.name.slice(1)}</p>`;
            }

            if (moveData.target) {
                html += `<p><strong>Target:</strong> ${moveData.target.name.replace(/-/g, ' ').toUpperCase()}</p>`;
            }

            modalContent.innerHTML = html;
            modal.style.display = 'block';
        })
        .catch(error => {
            console.error('Error fetching move data:', error);
            alert('Could not load move information');
        });
}

function createMoveModal() {
    const modal = document.createElement('div');
    modal.id = 'moveModal';
    modal.className = 'modal';

    const modalContent = document.createElement('div');
    modalContent.className = 'modal-content';

    const closeBtn = document.createElement('span');
    closeBtn.className = 'close-btn';
    closeBtn.textContent = '×';
    closeBtn.onclick = () => modal.style.display = 'none';

    modalContent.appendChild(closeBtn);
    modal.appendChild(modalContent);
    document.body.appendChild(modal);

    modal.onclick = event => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    };

    return modal;
}

/* ===== AUTOCOMPLETE SYSTEM ===== */
function initializeAutocomplete() {
    const datalist = document.getElementById('pokemonList');
    const input = document.getElementById('searchInput');
    if (!datalist || !input) return;

    P.getPokemonsList({ limit: MAX_POKEMON_ID })
        .then(response => {
            const pokemonNames = response.results.map(p => p.name);

            // Populate datalist with all names
            pokemonNames.forEach(name => {
                const option = document.createElement('option');
                option.value = name;
                datalist.appendChild(option);
            });

            // Add fuzzy search functionality
            input.addEventListener('input', e => {
                const value = e.target.value.toLowerCase().trim();
                if (value.length < 2) return;

                const matches = pokemonNames
                    .filter(name => {
                        const nameLower = name.toLowerCase();
                        if (nameLower.startsWith(value)) return true;
                        if (nameLower.includes(value)) return true;
                        return levenshteinDistance(nameLower, value) <= 2;
                    })
                    .slice(0, 5);

                datalist.innerHTML = '';
                matches.forEach(match => {
                    const option = document.createElement('option');
                    option.value = match;
                    datalist.appendChild(option);
                });
            });
        })
        .catch(error => console.error('Error loading Pokémon list for autocomplete:', error));
}

function levenshteinDistance(str1, str2) {
    const matrix = [];
    for (let i = 0; i <= str2.length; i++) {
        matrix[i] = [i];
    }
    for (let j = 0; j <= str1.length; j++) {
        matrix[0][j] = j;
    }
    for (let i = 1; i <= str2.length; i++) {
        for (let j = 1; j <= str1.length; j++) {
            if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1,
                    matrix[i][j - 1] + 1,
                    matrix[i - 1][j] + 1
                );
            }
        }
    }
    return matrix[str2.length][str1.length];
}

/* ===== INITIALIZATION ===== */
document.addEventListener('DOMContentLoaded', function() {
    initializeAutocomplete();

    const form = document.getElementById('searchForm');
    const input = document.getElementById('searchInput');

    if (form && input) {
        form.addEventListener('submit', e => {
            e.preventDefault();
            const value = input.value.trim();
            if (value) {
                displayMon(value);
            }
        });
    }
});

// Debug functions (commented out for production)
// window.onload = function() {
//     filterGen(1);
//     displayMon('squirtle');
//     FindMon('raichu');
//     FindMon(25);
// };