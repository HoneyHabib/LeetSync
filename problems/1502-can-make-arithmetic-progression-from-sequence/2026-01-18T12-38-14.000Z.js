/**
 * @param {number[]} arr
 * @return {boolean}
 */
var canMakeArithmeticProgression = function(arr) {
    const sortedArr=arr.sort((a,b)=>a-b);
    const diff=sortedArr[1]-sortedArr[0];
    for(let i=0;i<sortedArr.length-1;i++){
    if(sortedArr[i+1]-sortedArr[i] !== diff){
        return false;
    }
    }return true;
};