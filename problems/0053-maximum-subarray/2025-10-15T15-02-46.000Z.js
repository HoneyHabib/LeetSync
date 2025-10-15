/**
 * @param {number[]} nums
 * @return {number}
 */
var maxSubArray = function(nums) {
    let currentSum=nums[0];
    let maxSum=nums[0];

    for(let i=1; i<nums.length;i++){
        currentSum= Math.max(currentSum,0)+nums[i]
        maxSum=Math.max(currentSum,maxSum)
        if(currentSum<0){
            currentSum=0
        }
        
    }
    return maxSum;
};