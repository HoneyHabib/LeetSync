/**
 * @param {string} s
 * @param {string} t
 * @return {boolean}
 */
var isIsomorphic = function(s, t) {
    let sMap= new Map;
    let tMap= new Map;

    for(let i=0; i<s.length;i++){
        //set mapping not found set
        if(!sMap[s[i]] && !tMap[t[i]]){
        sMap[s[i]]=t[i]
        tMap[t[i]]=s[i]
        }
        //mapping exist but mismathed then return
        else if(sMap[s[i]]!==t[i]) return false;
        else if(tMap[t[i]] !== s[i]) return false;
        
    }
    //after whole checking return
    return true;


};