/**
 * @param {number[]} nums
 * @param {number} k
 * @return {boolean}
 */
var checkSubarraySum = function(nums, k) {
    let prefixSumMap= new Map();
    prefixSumMap.set(0,-1);
    let sum=0
    for(let i=0;i<nums.length;i++){
        sum += nums[i];
        const remainder= sum%k
        if (prefixSumMap.has(remainder)) {
            if (i - prefixSumMap.get(remainder) > 1) {
                return true;
            }
        }
        else{
            prefixSumMap.set(remainder,i);
        }
    }

    return false;
};