/**
 * @param {string} pattern
 * @param {string} s
 * @return {boolean}
 */
var wordPattern = function(pattern, s) {
    let arrS=s.split(' ')
    if(arrS.length !== pattern.length) return false;

    for(let i=0;i<pattern.length;i++){
        if(pattern.indexOf(pattern[i]) !== arrS.indexOf(arrS[i])) return false;
    }
    return true;
};