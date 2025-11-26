/**
 * @param {number[]} nums
 * @return {number}
 */
var maxSubArray = function(nums) {
   let prefix = 0;
    let minPrefix = 0; 
    let maxSum = -Infinity;

    for (let n of nums) {
        prefix += n;  // 1) update running prefix sum

        // 2) best subarray ending here
        maxSum = Math.max(maxSum, prefix - minPrefix);

        // 3) update smallest prefix so far
        minPrefix = Math.min(minPrefix, prefix);
    }
    
    return maxSum;
};