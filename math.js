/* ===== RPG MATH CALCULATIONS ===== */

/**
 * Calculate health bonus from base stat
 * @param {number} base - The base HP stat
 * @returns {number} Health bonus value
 */
function health(base) {
    return Math.trunc(base / 5) + 5;
}

/**
 * Calculate stat bonus from base stat
 * @param {number} base - The base stat value
 * @returns {number} Stat bonus value
 */
function statsCalc(base) {
    let bonus = 0;
    while (base >= 25) {
        bonus++;
        base -= 25;
    }
    return bonus;
}

/**
 * Calculate combat speed bonus from base stat
 * @param {number} base - The base Speed stat
 * @returns {number} Combat speed bonus value
 */
function combatSpeed(base) {
    let bonus = 0;
    while (base >= 10) {
        bonus++;
        base -= 10;
    }
    return bonus;
}

/**
 * Convert attack power to dice notation
 * @param {number} power - The move's power value
 * @returns {string} Dice notation (e.g., "2d6", "d4")
 */
function atkDice(power) {
    const diceTable = [
        { threshold: 126, dice: "3d6" },
        { threshold: 111, dice: "2d6 + d4" },
        { threshold: 91, dice: "2d6" },
        { threshold: 76, dice: "d6 + d4" },
        { threshold: 56, dice: "2d4" },
        { threshold: 41, dice: "d6" },
        { threshold: 21, dice: "d4" }
    ];

    // Find the appropriate dice for the power level (highest threshold first)
    for (const entry of diceTable) {
        if (power >= entry.threshold) {
            return entry.dice;
        }
    }

    // Default for very low power moves
    return "d3";
}