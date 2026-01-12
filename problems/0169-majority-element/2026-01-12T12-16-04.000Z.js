/**
 * @param {number[]} nums
 * @return {number}
 */
var majorityElement = function(nums) {
    const numsMap =new Map()
    const majority=nums.length/2
    for(let i of nums){
        numsMap.set(i, (numsMap.get(i) || 0)+1)
    }
    for(let [key,value] of numsMap){
    if (value >= majority ) {
        return key;
    }
    }
};