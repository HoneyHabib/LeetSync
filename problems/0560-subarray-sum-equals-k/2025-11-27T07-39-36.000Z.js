/**
 * @param {number[]} nums
 * @param {number} k
 * @return {number}
 */
var subarraySum = function(nums, k) {
    let prefixSum=0;
    let count = 0;
    const prefixSumCount=new Map

    prefixSumCount.set(0,1);
    for(let i=0;i<nums.length;i++){
        prefixSum+=nums[i];
        if(prefixSumCount.has(prefixSum-k)){
            count+=prefixSumCount.get(prefixSum-k)
        }
        prefixSumCount.set(prefixSum,(prefixSumCount.get(prefixSum)||0)+1)
    }
    return count;
};