/**
 * @param {number[]} nums
 * @param {number} goal
 * @return {number}
 */
var numSubarraysWithSum = function(nums, goal) {
    let totalCount=0;
    let currentSum=0;

    const freqMap= new Map();
    freqMap.set(0, 1);

    for(const num of nums){
        currentSum+=num;
        totalCount+=freqMap.get(currentSum-goal) || 0;
        freqMap.set(currentSum, (freqMap.get(currentSum)||0)+1);
        
    }
    return totalCount;
};