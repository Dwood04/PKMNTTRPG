// Initialize Pokedex
const P = new Pokedex.Pokedex()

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
            const main = document.querySelector('main');
            main.innerHTML = '';
            const nameElem = document.createElement('h2');
            nameElem.textContent = response.name.charAt(0).toUpperCase() + response.name.slice(1);
            const img = document.createElement('img');
            img.src = response.sprites.front_default;
            img.alt = response.name;
            main.appendChild(nameElem);
            main.appendChild(img);
            drawStatGraph(response.stats);
            populateStatTable(response.stats);

            // Paginated moves list
            let currentPage = 1;
            const movesPerPage = 10;
            let selectedMethod = 'all';
            let moves = response.moves;

            const movesSection = document.createElement('section');
            movesSection.innerHTML = '<h3>Moves Learned</h3>';
            // Dropdown menu for learn method
            const methodDiv = document.createElement('div');
            methodDiv.style.marginBottom = '0.5rem';
            const methodLabel = document.createElement('label');
            methodLabel.textContent = 'Show moves learned by: ';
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
            movesSection.appendChild(methodDiv);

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
                    if (selectedMethod === 'level-up') {
                        li.textContent = `${filteredMoves[i].move.name} (Level ${filteredMoves[i].minLevel})`;
                    } else {
                        li.textContent = filteredMoves[i].move.name;
                    }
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

            movesSection.appendChild(movesList);
            movesSection.appendChild(navDiv);
            main.appendChild(movesSection);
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
        baseCell.textContent = stat.base_stat;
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
        bonusReceivedCell.textContent = "+" + statsCalc(stat.base_stat); // Replace with your bonus received logic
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

    const labels = ['HP'+': '+stats[0].base_stat, 'Attack'+': '+stats[1].base_stat, 'Defense'+': '+stats[2].base_stat, 'Sp. Atk'+': '+stats[3].base_stat, 'Sp. Def'+': '+stats[4].base_stat, 'Speed'+': '+stats[5].base_stat];
    const values = [
        stats[0].base_stat, // HP
        stats[1].base_stat, // Attack
        stats[2].base_stat, // Defense
        stats[3].base_stat, // Sp. Atk
        stats[4].base_stat, // Sp. Def
        stats[5].base_stat  // Speed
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
