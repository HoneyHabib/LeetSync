/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
var twoSum = function(nums, target) {
   for(let i=0;i<nums.length;i++){
        for(let j=0;j<nums.length;j++){
            if(j==i) continue;
            let targetSum=nums[i]+nums[j]
            let number=[i,j]
            if(targetSum==target)
                return number;
        }
    }
};