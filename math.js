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
        case (base >=126):
            resp = "3d6";
            break;
        case (base >= 111):
            resp = "2d6 + d4";
            break;
        case (base >= 91):
            resp = "2d6";
            break;
        case (base >= 76):
            resp = "d6 + d4";
            break;
        case (base >= 56):
            resp = "2d4";
            break;
        case (base >= 41):
            resp = "d6";
            break;
        case (base >= 21):
            resp = "d4";
            break;
        case (base <= 20):
            resp = "d3";
            break;
            default:

            return;
    }
    return resp;
}