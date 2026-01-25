/**
 * @param {string} secret
 * @param {string} guess
 * @return {string}
 */
var getHint = function(secret, guess) {
    let secretMap= new Map();
    let guessMap= new Map();
    let bulls=0;
    let cows=0;

    for(let i=0;i<secret.length;i++){
        if(secret[i] === guess[i]){
            bulls++;

        }else{
            secretMap.set(secret[i], (secretMap.get(secret[i]) || 0) + 1);
            guessMap.set(guess[i], (guessMap.get(guess[i]) || 0) + 1);
        }  

    }
    for(const[char,count] of secretMap ){
        if(guessMap.has(char)){
            cows += Math.min(count, guessMap.get(char));
        }
    }
    return `${bulls}A${cows}B`;
};