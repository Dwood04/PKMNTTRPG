//calc health need to add lvl bonus
function health(base){

    return (Math.trunc(base/5)+5);
}

//calc all other bonuses
function statsCalc(base){
    let i = 0;
    while (base >= 25){
        i++;
        base -= 25;
    }
    return i;
}

//calc combat speed
function combatSpeed(base){
     let i = 0
    while (base >= 10){
        i++;
        base -= 10;
    }
    return i;
}

//calc atk dice
function atkDice(base){
    var resp = "";
    switch(true){
        case (base >=121):
            resp = "3d6";
            break;
        case (base >= 101):
            resp = "d12";
            break;
        case (base >= 81):
            resp = "d10";
            break;
        case (base >= 61):
            resp = "d8";
            break;
        case (base >= 41):
            resp = "d6";
            break;
        case (base <= 40):
            resp = "d4";
            break;
            default:
            // Invalid generation
            console.error('Invalid generation number. Please enter a number between 1 and 9.');
            return;

    }
    return resp;
}