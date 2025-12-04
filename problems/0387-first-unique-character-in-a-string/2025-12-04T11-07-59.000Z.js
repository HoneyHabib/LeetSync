/**
 * @param {string} s
 * @return {number}
 */
var firstUniqChar = function(s) {
    let sSet={}

    for(let i=0;i<s.length;i++){
        sSet[s[i]]=(sSet[s[i]] ||0) +1;
    }
    for(let i=0;i<s.length;i++){
        if(sSet[s[i]]==1){
            return i;
        }
    }
    return -1
};