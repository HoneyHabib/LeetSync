/**
 * @param {string} ransomNote
 * @param {string} magazine
 * @return {boolean}
 */
var canConstruct = function(ransomNote, magazine) {
    const magMap=new Map()
    for(const letter of magazine){
        magMap.set(letter,(magMap.get(letter)||0)+1);
    }
    for(const letter of ransomNote){
        if (!magMap.has(letter) || magMap.get(letter) === 0) {
            return false;
        }
        magMap.set(letter,magMap.get(letter)-1)
        
    }return true;
};