// Initialize Pokedex
const P = new Pokedex.Pokedex()

// mapping from Pokémon move types to button colors
const typeColors = {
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

//load test
window.onload = function() {
    //flterGen(1); //uncomment to test gen filter
    //reactive display preliminary test
    //displayMon('squirtle');
    //search test with name
    //FindMon('raichu');
    //search test with id
    //FindMon(25);
}
//find mon by name or id


function FindMon(input) {
    //check if number or string
    if (isNaN(input)) {
         //load mon
        P.getPokemonByName(input).then(function(response) {
         //placeholder for now but proves it works
        console.log(response);
         //end placeholder
        }).catch(function(error) {
            console.error('Error fetching Pokémon data:', error);
        });

    } else {
         //load mon
        P.getPokemonByName(input).then(function(response) {
         //placeholder for now but proves it works
        console.log(response);
         //end placeholder
        }).catch(function(error) {
            console.error('Error fetching Pokémon data:', error);
        });
    }
}
//generate and display moves
function displayMoves(moves) {
    const movesContainer = document.createElement('div');
    movesContainer.style.textAlign = 'center';
    movesContainer.style.marginTop = '1rem';

    moves.forEach(move => {
        const moveElem = document.createElement('p');
        moveElem.textContent = move.move.name;
        movesContainer.appendChild(moveElem);
    });

    const main = document.querySelector('main');
    main.appendChild(movesContainer);
}

//filter by generation
function filterGen(gen) {
    // Determine the start and end IDs based on generation
    switch(gen) {
        case 1:
            var start = 1;
            var end = 151;
            break;
        case 2:
            var start = 152;
            var end = 251;
            break;
        case 3:
            var start = 252;
            var end = 386;
            break;
        case 4:
            var start = 387;
            var end = 493;
            break;
        case 5:
            var start = 494;
            var end = 649;
            break;
        case 6:
            var start = 650;
            var end = 721;
            break;
        case 7:
            var start = 722;
            var end = 809;
            break;  
        case 8:
            var start = 810;
            var end = 905;
            break;
        case 9:
            var start = 906;
            var end = 1025;
            break;
        default:
            // Invalid generation
            console.error('Invalid generation number. Please enter a number between 1 and 9.');
            return;
    }
    // loop through and get each pokemon in that gen
    for (let i = start; i <= end; i++) {
        P.getPokemonByName(i).then(function(response) {
            //placeholder for now but proves it works
            console.log(response);
            //end placeholder
        }).catch(function(error) {
            console.error('Error fetching Pokémon data:', error);
        });
    }

}


//display sprite + name (for now)
function displayMon(name) {
    P.getPokemonByName(name)
        .then(function(response) {
            // Show the card sections
            document.getElementById('pokemonCard').style.display = 'flex';
            document.getElementById('movesCard').style.display = 'block';

            // Populate Pokemon info
            const pokemonInfo = document.getElementById('pokemonInfo');
            pokemonInfo.innerHTML = '';
            const nameElem = document.createElement('h3');
            nameElem.textContent = response.name.charAt(0).toUpperCase() + response.name.slice(1);
            const img = document.createElement('img');
            img.src = response.sprites.front_default;
            img.alt = response.name;
            img.style.width = '150px';
            img.style.margin = '1rem 0';
            pokemonInfo.appendChild(nameElem);
            pokemonInfo.appendChild(img);
            
            // Draw stat graph and populate stat table
            drawStatGraph(response.stats);
            populateStatTable(response.stats);

            // Paginated moves list
            let currentPage = 1;
            const movesPerPage = 10;
            let selectedMethod = 'all';
            let moves = response.moves;

            const movesContent = document.getElementById('movesContent');
            movesContent.innerHTML = '';
            
            // Dropdown menu for learn method
            const methodDiv = document.createElement('div');
            methodDiv.style.marginBottom = '1rem';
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
            navDiv.style.margin = '1rem 0';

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
                const totalPages = Math.ceil(filteredMoves.length / movesPerPage);
                const start = (page - 1) * movesPerPage;
                const end = Math.min(start + movesPerPage, filteredMoves.length);
                for (let i = start; i < end; i++) {
                    const li = document.createElement('li');
                    const moveButton = document.createElement('button');
                    moveButton.className = 'move-btn';
                    if (selectedMethod === 'level-up') {
                        moveButton.textContent = `${filteredMoves[i].move.name} (Level ${filteredMoves[i].minLevel})`;
                    } else {
                        moveButton.textContent = filteredMoves[i].move.name;
                    }
                    moveButton.onclick = function(e) {
                        e.preventDefault();
                        showMoveInfo(filteredMoves[i].move.name);
                    };
                    // fetch move details to determine type color
                    P.getMoveByName(filteredMoves[i].move.name).then(function(moveData) {
                        const t = moveData.type && moveData.type.name;
                        const color = (t && typeColors[t]) ? typeColors[t] : '#4CAF50';
                        moveButton.style.backgroundColor = color;
                    }).catch(function(err) {
                        console.error('Error fetching move type for color:', err);
                    });
                    li.appendChild(moveButton);
                    movesList.appendChild(li);
                }
                navDiv.innerHTML = '';
                if (totalPages > 1) {
                    const prevBtn = document.createElement('button');
                    prevBtn.textContent = 'Previous';
                    prevBtn.disabled = page === 1;
                    prevBtn.onclick = function() {
                        if (currentPage > 1) {
                            currentPage--;
                            renderMovesPage(currentPage);
                        }
                    };
                    navDiv.appendChild(prevBtn);

                    const pageInfo = document.createElement('span');
                    pageInfo.textContent = ` Page ${page} of ${totalPages} `;
                    navDiv.appendChild(pageInfo);

                    const nextBtn = document.createElement('button');
                    nextBtn.textContent = 'Next';
                    nextBtn.disabled = page === totalPages;
                    nextBtn.onclick = function() {
                        if (currentPage < totalPages) {
                            currentPage++;
                            renderMovesPage(currentPage);
                        }
                    };
                    navDiv.appendChild(nextBtn);
                }
            }

            // Dropdown event
            methodSelect.addEventListener('change', function(e) {
                selectedMethod = e.target.value;
                currentPage = 1;
                renderMovesPage(currentPage);
            });

            movesContent.appendChild(movesList);
            movesContent.appendChild(navDiv);
            renderMovesPage(currentPage);
        })
        .catch(function(error) {
            console.error('Error fetching Pokémon data:', error);
        });
}

//populate stat table and recieved bonuses
function populateStatTable(stats) {
    const tbody = document.getElementById('statsTableBody');
    if (!tbody) return;
    tbody.innerHTML = ''; // Clear previous content
    stats.forEach(stat => {
        const row = document.createElement('tr');

        // Stat name
        const nameCell = document.createElement('td');
        nameCell.textContent = stat.stat.name;

        nameCell.style.border = '1px solid #ccc';
        nameCell.style.padding = '0.5rem';

        // Base value
        const baseCell = document.createElement('td');
        baseCell.textContent = (5 * Math.round(stat.base_stat/5));
        baseCell.style.border = '1px solid #ccc';
        baseCell.style.padding = '0.5rem';

        // Bonus value (placeholder, you can adjust as needed)
        const bonusCell = document.createElement('td');
        bonusCell.textContent = 0; // Replace with your bonus logic
        bonusCell.style.border = '1px solid #ccc';
        bonusCell.style.padding = '0.5rem';

        // bonus received placeholder
        const bonusReceivedCell = document.createElement('td');
        if(stat.stat.name == "hp"){
            bonusReceivedCell.textContent = health(stat.base_stat); // Replace with your bonus received logic
        }
        else{
        bonusReceivedCell.textContent = "+" + statsCalc((5 * Math.round(stat.base_stat/5))); // Replace with your bonus received logic
        }
        bonusReceivedCell.style.border = '1px solid #ccc';
        bonusReceivedCell.style.padding = '0.5rem';

        // Append cells to row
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

    // Clear previous drawing
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const labels = ['HP'+': '+(5 * Math.round(stats[0].base_stat/5)), 'Attack'+': '+(5 * Math.round(stats[1].base_stat/5)), 'Defense'+': '+(5 * Math.round(stats[2].base_stat/5)), 'Sp. Atk'+': '+(5 * Math.round(stats[3].base_stat/5)), 'Sp. Def'+': '+(5 * Math.round(stats[4].base_stat/5)), 'Speed'+': '+(5 * Math.round(stats[5].base_stat/5))];
    const values = [
        (5 * Math.round(stats[0].base_stat/5)), // HP
        (5 * Math.round(stats[1].base_stat/5)), // Attack
        (5 * Math.round(stats[2].base_stat/5)), // Defense
        (5 * Math.round(stats[3].base_stat/5)), // Sp. Atk
        (5 * Math.round(stats[4].base_stat/5)), // Sp. Def
        (5 * Math.round(stats[5].base_stat/5))  // Speed
    ];

    const maxStat = 252; // Adjust for scaling
    const centerX = 150, centerY = 150, radius = 100;
    const angleStep = (2 * Math.PI) / values.length;

    // Draw web
    ctx.strokeStyle = '#bbb';
    ctx.lineWidth = 1;
    for (let r = 0.25; r <= 1; r += 0.25) {
        ctx.beginPath();
        for (let i = 0; i < values.length; i++) {
            const angle = i * angleStep - Math.PI / 2;
            const x = centerX + Math.cos(angle) * radius * r;
            const y = centerY + Math.sin(angle) * radius * r;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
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

        // Axis line
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius);
        ctx.strokeStyle = '#ccc';
        ctx.stroke();
    }

    // Draw stat area
    ctx.beginPath();
    for (let i = 0; i < values.length; i++) {
        const value = Math.min(values[i], maxStat);
        const angle = i * angleStep - Math.PI / 2;
        const x = centerX + Math.cos(angle) * (radius * value / maxStat);
        const y = centerY + Math.sin(angle) * (radius * value / maxStat);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(239,83,80,0.4)';
    ctx.strokeStyle = '#ef5350';
    ctx.fill();
    ctx.stroke();
}

// Show move info in modal
function showMoveInfo(moveName) {
    P.getMoveByName(moveName).then(function(moveData) {
        // Create modal if it doesn't exist
        const modal = document.getElementById('moveModal') || createMoveModal();
        const modalContent = modal.querySelector('.modal-content');
        
        // Build move info HTML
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
                // Replace placeholders with actual values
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
    }).catch(function(error) {
        console.error('Error fetching move data:', error);
        alert('Could not load move information');
    });
}

// Create move info modal
function createMoveModal() {
    const modal = document.createElement('div');
    modal.id = 'moveModal';
    modal.className = 'modal';
    
    const modalContent = document.createElement('div');
    modalContent.className = 'modal-content';
    
    const closeBtn = document.createElement('span');
    closeBtn.className = 'close-btn';
    closeBtn.textContent = '×';
    closeBtn.onclick = function() {
        modal.style.display = 'none';
    };
    
    modalContent.appendChild(closeBtn);
    modal.appendChild(modalContent);
    document.body.appendChild(modal);
    
    // Close modal when clicking outside
    modal.onclick = function(event) {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    };
    
    return modal;
}

// Handle form submission
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('searchForm');
    const input = document.getElementById('searchInput');
    if (form && input) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const value = input.value.trim();
            if (value) {
                displayMon(value);
            }
        });
    }
});
