/**
 * @param {string} s
 * @param {string} t
 * @return {boolean}
 */
var isIsomorphic = function(s, t) {
    if(s.length!==t.length) return false;

    let sMap= new Map();
    let tMap= new Map();

    for(let i=0;i<s.length;i++){
        //checking if the char 1st occourance is found or not if not then setting it
        if(!sMap.has(s[i]) && !tMap.has(t[i])){
            //setting bidirectional relation
           sMap.set(s[i],t[i]);
           tMap.set(t[i],s[i]);
        }
        //checking the bidirectional relation is not true for any case then false
        else if(sMap.get(s[i]) !== t[i] || tMap.get(t[i])!==s[i]){
            return false;
        } 
    }
    return true;
};