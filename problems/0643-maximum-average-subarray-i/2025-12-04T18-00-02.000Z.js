/**
 * @param {number[]} nums
 * @param {number} k
 * @return {number}
 */
var findMaxAverage = function(nums, k) {
    let currSum=0
    for(i=0;i<k;i++){
        currSum+=nums[i];
    }
    let maxSum=currSum
    for(i=k;i<nums.length;i++){
        currSum+=nums[i]-nums[i-k];
        if(currSum>maxSum)
        maxSum=currSum
    }
    return maxSum/k
};