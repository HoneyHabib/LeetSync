/**
 * @param {string} pattern
 * @param {string} s
 * @return {boolean}
 */
var wordPattern = function(pattern, s) {
    let sMap= new Map;
    let pMap= new Map;
    let arrS= s.split(' ');
    if(arrS.length !== pattern.length) return false;

    for(let i=0; i<arrS.length;i++){
        let char=pattern[i];
        let word=arrS[i]
        //set mapping not found set
        if(!sMap.has(word) && !pMap.has(char)){
        sMap.set(word,char)
        pMap.set(char,word)
        }
        //mapping exist but mismathed then return
        else if(sMap.get(word)!==char || pMap.get(char) !== word) return false;
        
    }
    //after whole checking return
    return true;

};